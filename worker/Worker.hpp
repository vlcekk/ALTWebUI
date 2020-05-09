#ifndef ALIB_WEB_WORKER_HPP
#define ALIB_WEB_WORKER_HPP

#include <memory>
#include <cms/Connection.h>
#include <cms/ConnectionFactory.h>
#include <json/value.h>
#include <json/json.h>
#include <future>
#include "graph/AlgorithmGraphEvaluator.hpp"
#include "graph/NodesFromJSONBuilder.hpp"
#include "graph/topSort.hpp"

class WorkerTimeoutException : public std::runtime_error {
public:
    explicit WorkerTimeoutException(const char * msg) : std::runtime_error(msg) {}
};

class Worker {
public:
    Worker() : run(false) {};

    ~Worker() {
        closeConnection();
    }

    void listen(const char * url, unsigned int timeout) {
        run = true;
        std::chrono::milliseconds timeoutDuration(timeout);

        std::unique_ptr<cms::ConnectionFactory> connectionFactory(cms::ConnectionFactory::createCMSConnectionFactory(url));
        connection = std::unique_ptr<cms::Connection>(connectionFactory->createConnection());
        std::unique_ptr<cms::Session>
            requestSession(connection->createSession(cms::Session::CLIENT_ACKNOWLEDGE)),
            responseSession(connection->createSession(cms::Session::AUTO_ACKNOWLEDGE));

        std::unique_ptr<cms::Queue> requestQueue(requestSession->createQueue("request?consumer.prefetchSize=1"));
        std::unique_ptr<cms::Queue> responseQueue(responseSession->createQueue("response"));
        std::unique_ptr<cms::MessageConsumer> requestConsumer(requestSession->createConsumer(requestQueue.get()));
        std::unique_ptr<cms::MessageProducer> responseProducer(requestSession->createProducer(responseQueue.get()));

        Json::Reader jsonReader;

        connection->start();

        while (run) {
            std::unique_ptr<cms::TextMessage> message(dynamic_cast<cms::TextMessage*>(requestConsumer->receive()));

            Json::Value json;
            jsonReader.parse(message->getText(), json);
            int taskId = json["taskId"].asInt();

            std::cout << "Evaluating task " << json["taskId"].asInt() << std::endl;

            auto future = std::async(std::launch::async, [& json] {
                auto nodes = NodesFromJSONBuilder::NodesFromBody(json);
                auto sortedNodes = topSort(*NodesFromJSONBuilder::NodesFromBody(json));
                return AlgorithmGraphEvaluator(sortedNodes).evaluate();
            });

            if (future.wait_for(timeoutDuration) == std::future_status::timeout) {
                const char * errorMessage = "Evaluation timed out";

                replyError(*responseSession, *responseProducer, taskId, errorMessage);
                message->acknowledge();

                throw WorkerTimeoutException(errorMessage);
            }

            std::shared_ptr<std::map<std::string, std::string>> outputMap;

            try {
                outputMap = future.get();
            } catch (std::exception & e) {
                replyError(*responseSession, *responseProducer, taskId, e.what());
                message->acknowledge();
                continue;
            }

            replyOutputs(*responseSession, *responseProducer, taskId, *outputMap);
            message->acknowledge();
        }
    }

    void stop() {
        run = false;
    }

    void closeConnection() {
        if (connection) connection->close();
    }

private:
    bool run;
    std::unique_ptr<cms::Connection> connection;

    void replyOutputs(cms::Session & session, cms::MessageProducer & responseProducer, int taskId, const std::map<std::string, std::string> & outputMap) {
        Json::Value outputsJson(Json::objectValue);

        for (const auto &outputEntry : outputMap)
            outputsJson[outputEntry.first] = outputEntry.second;

        std::cout << "evaluated task " << taskId << std::endl;
        reply(session, responseProducer, taskId, outputsJson);
    }

    void replyError(cms::Session & session, cms::MessageProducer & responseProducer, int taskId, const char * errorMessage) {
        Json::Value errorJson;
        errorJson["error"] = errorMessage;
        reply(session, responseProducer, taskId, errorJson);
    };

    void reply(cms::Session & session, cms::MessageProducer & responseProducer, int taskId, Json::Value & json) {
        json["taskId"] = taskId;
        auto output = Json::FastWriter().write(json);
        responseProducer.send(session.createTextMessage(output));
    }
};

#endif //ALIB_WEB_WORKER_HPP
