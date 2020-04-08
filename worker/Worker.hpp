#ifndef ALIB_WEB_WORKER_HPP
#define ALIB_WEB_WORKER_HPP


#include <future>
#include <chrono>
#include <utility>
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
        Json::Reader jsonReader;
        Json::FastWriter jsonWriter;

        while (repSocket.connected()) {
            zmq::message_t message;
            repSocket.recv(&message);


            Json::Value json;
            std::string jsonString = static_cast<char *>(message.data());
            jsonReader.parse(jsonString, json);

            auto nodes = topSort(*NodesFromJSONBuilder::NodesFromBody(json["payload"]));

            auto future = std::async(std::launch::async, [nodes]{
                return AlgorithmGraphEvaluator(nodes).evaluate();
            });

            if (future.wait_for(timeoutDuration) == std::future_status::timeout) {
                Json::Value errorPayload;
                errorPayload["error"] = "Evaluation timed out";
                json["payload"] = errorPayload;
                auto output = jsonWriter.write(json);

                repSocket.send(output.c_str(), output.length());

                closeSocket();
                exit(EVALUATION_TIMEOUT);
            }

            auto outputMap = future.get();

            Json::Value outputJson;
            for (const auto & outputEntry : *outputMap)
                outputJson[outputEntry.first] = outputEntry.second;

            json["payload"] = outputJson;
            auto output = jsonWriter.write(json);

            zmq::message_t response(output.c_str(), output.size());
            repSocket.send(response);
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
};


#endif //ALIB_WEB_WORKER_HPP
