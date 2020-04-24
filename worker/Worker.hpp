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

class WorkerTimeoutException : public std::runtime_error {
public:
    explicit WorkerTimeoutException(const char * msg) : std::runtime_error(msg) {}
};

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

        while (repSocket.connected()) {
            zmq::message_t message;
            repSocket.recv(&message);

            Json::Value json;
            std::string jsonString = static_cast<char *>(message.data());
            jsonReader.parse(jsonString, json);

            std::shared_ptr<std::map<std::string, std::string>> outputMap;

            try {
                auto future = std::async(std::launch::async, [& json] {
                    auto nodes = NodesFromJSONBuilder::NodesFromBody(json["payload"]);
                    int a = nodes->size();
                    auto sortedNodes = topSort(*NodesFromJSONBuilder::NodesFromBody(json["payload"]));
                    return AlgorithmGraphEvaluator(sortedNodes).evaluate();
                });

                if (future.wait_for(timeoutDuration) == std::future_status::timeout)
                    throw WorkerTimeoutException("Evaluation timed out");

                outputMap = future.get();
            }
            catch (WorkerTimeoutException & e) {
                replyError(json, e.what());
                closeSocket();
                exit(EVALUATION_TIMEOUT);
            }
            catch (std::exception & e) {
                std::cerr << e.what() << std::endl;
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
        auto output = Json::FastWriter().write(json);

        zmq::message_t response(output.c_str(), output.size());
        repSocket.send(response);
    }
};


#endif //ALIB_WEB_WORKER_HPP
