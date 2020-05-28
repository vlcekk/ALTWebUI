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
#include "graph/filterInvalidNodes.hpp"


class Worker : public cms::MessageListener {
public:
    explicit Worker() = default;

    ~Worker() override {
        closeConnection();
    }

    void listen(const char * brokerUrl, unsigned int timeout) {
        timeoutDuration = std::chrono::milliseconds(timeout);
        std::unique_ptr<cms::ConnectionFactory> connectionFactory(cms::ConnectionFactory::createCMSConnectionFactory(brokerUrl));
        connection = std::unique_ptr<cms::Connection>(connectionFactory->createConnection());

        requestSession = std::unique_ptr<cms::Session>(connection->createSession(cms::Session::CLIENT_ACKNOWLEDGE)),
        responseSession = std::unique_ptr<cms::Session>(connection->createSession(cms::Session::AUTO_ACKNOWLEDGE));

        requestQueue = std::unique_ptr<cms::Queue>(requestSession->createQueue("request?consumer.prefetchSize=1"));
        responseQueue = std::unique_ptr<cms::Queue> (responseSession->createQueue("response"));
        requestConsumer = std::unique_ptr<cms::MessageConsumer>(requestSession->createConsumer(requestQueue.get()));
        responseProducer = std::unique_ptr<cms::MessageProducer> (requestSession->createProducer(responseQueue.get()));

        requestConsumer->setMessageListener(this);
        connection->start();
    }

    void closeConnection() {
        if (requestConsumer) requestConsumer->close();
        if (responseProducer) responseProducer->close();
        if (connection) connection->close();
    }

    void onMessage(const cms::Message *message) override {
            const auto * textMessage = dynamic_cast<const cms::TextMessage*>(message);

            Json::CharReaderBuilder jsonReaderBuilder;
            const std::unique_ptr<Json::CharReader> jsonReader(jsonReaderBuilder.newCharReader());
            Json::Value json;

			std::string errs;
            jsonReader->parse(textMessage->getText().c_str(), textMessage->getText().c_str() + textMessage->getText().size(), &json, &errs);
            int taskId = json["taskId"].asInt();

            std::cout << "evaluating task " << json["taskId"].asInt() << std::endl;

            auto future = std::async(std::launch::async, [& json] {
                auto nodes = NodesFromJSONBuilder::NodesFromBody(json);
                auto filteredNodes = filterInvalidNodes(*nodes);
                auto sortedNodes = topSort(*filteredNodes);
                return AlgorithmGraphEvaluator(sortedNodes).evaluate();
            });

            if (future.wait_for(timeoutDuration) == std::future_status::timeout) {
                const char * errorMessage = "Evaluation timed out";

                replyError(*responseSession, *responseProducer, taskId, errorMessage);
                message->acknowledge();

                std::cerr << errorMessage << std::endl;
                std::exit(EVALUATION_TIMEOUT);
            }

            std::shared_ptr<std::map<std::string, std::string>> outputMap;

            try {
                outputMap = future.get();
            } catch (std::exception & e) {
                replyError(*responseSession, *responseProducer, taskId, e.what());
                message->acknowledge();
                return;
            }

            replyOutputs(*responseSession, *responseProducer, taskId, *outputMap);
            message->acknowledge();
    }

private:
    std::chrono::milliseconds timeoutDuration;
    std::unique_ptr<cms::Connection> connection;
    std::unique_ptr<cms::Session> requestSession, responseSession;
    std::unique_ptr<cms::Queue> requestQueue, responseQueue;
    std::unique_ptr<cms::MessageConsumer> requestConsumer;
    std::unique_ptr<cms::MessageProducer> responseProducer;

    void replyOutputs(cms::Session & session, cms::MessageProducer & responseProducer, int taskId, const std::map<std::string, std::string> & outputMap) {
        Json::Value outputsJson(Json::objectValue);

        for (const auto &outputEntry : outputMap)
            outputsJson[outputEntry.first] = outputEntry.second;

        std::cout << "evaluated task " << taskId << std::endl;

        Json::Value responseJson;
        responseJson["outputs"] = outputsJson;
        reply(session, responseProducer, taskId, responseJson);
    }

    void replyError(cms::Session & session, cms::MessageProducer & responseProducer, int taskId, const char * errorMessage) {
        Json::Value errorJson;
        errorJson["error"] = errorMessage;
        reply(session, responseProducer, taskId, errorJson);
    };

    void reply(cms::Session & session, cms::MessageProducer & responseProducer, int taskId, Json::Value & json) {
        json["taskId"] = taskId;
		auto output = Json::writeString(Json::StreamWriterBuilder(), json);
        responseProducer.send(session.createTextMessage(output));
    }


};

#endif //ALIB_WEB_WORKER_HPP
