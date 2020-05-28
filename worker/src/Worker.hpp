#ifndef ALIB_WEB_WORKER_HPP
#define ALIB_WEB_WORKER_HPP

#include <memory>
#include <cms/Connection.h>
#include <cms/ConnectionFactory.h>
#include <json/value.h>
#include <json/json.h>
#include <future>
#include <iomanip>
#include "graph/AlgorithmGraphEvaluator.hpp"
#include "graph/NodesFromJSONBuilder.hpp"
#include "graph/topSort.hpp"
#include "graph/filterInvalidNodes.hpp"


class Worker : public cms::MessageListener {
public:
    explicit Worker(bool debug = false) : debug(debug), timeoutDuration() {};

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

            Json::Value json;

            std::stringstream stream;
            stream << textMessage->getText();
            stream >> json;

			std::string errs;
            int taskId = json["taskId"].asInt();

            std::cout << getTimestamp() << '\t' << "Evaluating task " << json["taskId"].asInt() << std::endl;
            if (debug) std::cout << json << std::endl;

            auto future = std::async(std::launch::async, [& json] {
                auto nodes = NodesFromJSONBuilder::NodesFromBody(json);
                auto filteredNodes = filterInvalidNodes(*nodes);
                auto sortedNodes = topSort(*filteredNodes);
                return AlgorithmGraphEvaluator(sortedNodes).evaluate();
            });

            if (future.wait_for(timeoutDuration) == std::future_status::timeout) {
                std::string errorMessage = getTimestamp() + "\tEvaluation timed out";

                replyError(*responseSession, *responseProducer, taskId, errorMessage.c_str());
                message->acknowledge();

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

            std::cout << getTimestamp() << '\t' << "Evaluated task " << taskId << std::endl;
            replyOutputs(*responseSession, *responseProducer, taskId, *outputMap);
            message->acknowledge();
    }

private:
    bool debug;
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

        Json::Value responseJson;
        responseJson["outputs"] = outputsJson;

        reply(session, responseProducer, taskId, responseJson);
    }

    void replyError(cms::Session & session, cms::MessageProducer & responseProducer, int taskId, const char * errorMessage) {
        std::cout << getTimestamp() << '\t' << "Error: " << errorMessage << std::endl;
        Json::Value errorJson;
        errorJson["error"] = errorMessage;
        reply(session, responseProducer, taskId, errorJson);
    };

    void reply(cms::Session & session, cms::MessageProducer & responseProducer, int taskId, Json::Value & json) {
        json["taskId"] = taskId;
		auto output = Json::writeString(Json::StreamWriterBuilder(), json);
        responseProducer.send(session.createTextMessage(output));

        std::cout << getTimestamp() << '\t' << "Replied to task " << taskId << std::endl;
        if (debug) std::cout << json << std::endl;
    }

    std::string getTimestamp() const {
        std::string str;
        std::stringstream stream;

        std::time_t time = std::chrono::system_clock::to_time_t(std::chrono::system_clock::now());
        stream << std::put_time(std::localtime( &time ), "%FT%T%z");
        stream >> str;

        return str;
    }
};

#endif //ALIB_WEB_WORKER_HPP
