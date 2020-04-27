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
            zmq::message_t taskId;
            zmq::message_t message;

            repSocket.recv(&taskId);
            repSocket.recv(&message);

            Json::Value json;
            std::string jsonString = static_cast<char *>(message.data());
            jsonReader.parse(jsonString, json);

            std::shared_ptr<std::map<std::string, std::string>> outputMap;

            try {
                auto future = std::async(std::launch::async, [& json] {
                    auto nodes = NodesFromJSONBuilder::NodesFromBody(json);
                    auto sortedNodes = topSort(*NodesFromJSONBuilder::NodesFromBody(json));
                    return AlgorithmGraphEvaluator(sortedNodes).evaluate();
                });

                if (future.wait_for(timeoutDuration) == std::future_status::timeout)
                    throw WorkerTimeoutException("Evaluation timed out");

                outputMap = future.get();
            }
            catch (WorkerTimeoutException & e) {
                replyError(taskId, e.what());
                closeSocket();
                exit(EVALUATION_TIMEOUT);
            }
            catch (std::exception & e) {
                replyError(taskId, e.what());
                continue;
            }

            Json::Value outputsJson(Json::objectValue);
            for (const auto &outputEntry : *outputMap)
                outputsJson[outputEntry.first] = outputEntry.second;

            Json::Value response(Json::objectValue);
            response["outputs"] = outputsJson;

            reply(taskId, response);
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

    void replyError(zmq::message_t & id, const char * message) {
        Json::Value json(Json::objectValue);
        json["error"] = message;
        reply(id, json);
    }

    void reply(zmq::message_t & taskId, const Json::Value & json) {
        auto output = Json::FastWriter().write(json);

        zmq::message_t response(output.c_str(), output.size());
        repSocket.send(taskId, zmq::send_flags::sndmore);
        repSocket.send(response, zmq::send_flags::none);
    }
};


#endif //ALIB_WEB_WORKER_HPP
