#ifndef ALIB_WEB_WORKER_HPP
#define ALIB_WEB_WORKER_HPP


#include <future>
#include <chrono>
#include <utility>
#include <iostream>
#include <zmq.hpp>
#include <json/json.h>
#include "graph/NodesFromJSONBuilder.hpp"
#include "graph/AlgorithmGraphEvaluator.hpp"
#include "graph/topSort.hpp"
#include "utility.hpp"


class Worker {
public:
    explicit Worker(zmq::context_t & context) :
        repSocket(context, ZMQ_REP) {}

    ~Worker() {
        closeSocket();
    }


    void connect(const std::string & url) {
        this->url = url;
        repSocket.connect(url);
    }

    void run(unsigned int timeout) {
        std::chrono::milliseconds timeoutDuration(timeout);

        while (repSocket.connected()) {
            zmq::message_t message;
            repSocket.recv(message, zmq::recv_flags::none);

            Json::Value json;
            std::stringstream stringStream(static_cast<char *>(message.data()));
            stringStream >> json;

            auto future = std::async(std::launch::async, [& json] {
                auto nodes = NodesFromJSONBuilder::NodesFromBody(json["payload"]);
                auto sortedNodes = topSort(*NodesFromJSONBuilder::NodesFromBody(json["payload"]));
                return AlgorithmGraphEvaluator(sortedNodes).evaluate();
            });

            if (future.wait_for(timeoutDuration) == std::future_status::timeout) {
                replyError(json, "Evaluation timed out");
                closeSocket();
                exit(EVALUATION_TIMEOUT);
            }

            std::shared_ptr<std::map<std::string, std::string>> outputMap;

            try {
                outputMap = future.get();
            }
            catch (std::exception & e) {
                replyError(json, e.what());
            }

            Json::Value outputJson;

            for (const auto &outputEntry : *outputMap)
                outputJson[outputEntry.first] = outputEntry.second;

            json["payload"] = outputJson;
            reply(json);
        }
    }

    void stop() {
        if (repSocket.connected()) repSocket.disconnect(url);
    }

private:
    std::string url;
    zmq::socket_t repSocket;

    void closeSocket() {
        if (repSocket.connected()) repSocket.disconnect(url);
        repSocket.close();
    }

    void replyError(Json::Value & json, const char * message) {
        Json::Value errorPayload;
        errorPayload["error"] = message;
        json["payload"] = errorPayload;
        reply(json);
    }

    void reply(const Json::Value & json) {
        std::unique_ptr<Json::StreamWriter> writer(Json::StreamWriterBuilder().newStreamWriter());
        std::stringstream stringStream;
        writer->write(json, static_cast<Json::OStream *>(&stringStream));

        auto output = stringStream.str();
        zmq::message_t response(output.c_str(), output.size());
        repSocket.send(response, zmq::send_flags::none);
    }
};


#endif //ALIB_WEB_WORKER_HPP
