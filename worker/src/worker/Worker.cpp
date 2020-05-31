#include "Worker.hpp"

#include <future>
#include <memory>
#include <utility>
#include <cms/Connection.h>
#include <cms/ConnectionFactory.h>
#include <json/value.h>
#include <json/json.h>
#include "graph/AlgorithmEvaluator.hpp"
#include "graph/NodesFromJSONBuilder.hpp"


Worker::Worker(
        std::shared_ptr<IAlgorithmEvaluator> evaluator,
        std::shared_ptr<INodesFromJSONBuilderFactory> nodesFromJSONBuilderFactory,
        std::shared_ptr<ITaskLogger> logger)
        : evaluator(std::move(evaluator)),
          nodesFromJSONBuilderFactory(std::move(nodesFromJSONBuilderFactory)),
          logger(std::move(logger)),
          timeoutDuration() {};

Worker::~Worker() {
    closeConnection();
}

void Worker::listen(const char * brokerUrl, unsigned int timeout) {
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

void Worker::closeConnection() {
    if (requestConsumer) requestConsumer->close();
    if (responseProducer) responseProducer->close();
    if (connection) connection->close();
}

void Worker::onMessage(const cms::Message *message) {
    const auto * textMessage = dynamic_cast<const cms::TextMessage*>(message);

    Json::Value json;

    std::stringstream stream;
    stream << textMessage->getText();
    stream >> json;

    int taskId = json["taskId"].asInt();

    logger->logRequest(taskId, json);

    auto future = std::async(std::launch::async,[& json, evaluator = evaluator, nodesFromJSONBuilderFactory = nodesFromJSONBuilderFactory] {
        auto builder = nodesFromJSONBuilderFactory->createBuilder();
        auto nodes = builder->withRoot(json).get();
        return evaluator->evaluate(*nodes);
    });

    if (future.wait_for(timeoutDuration) == std::future_status::timeout) {
        replyError(*responseSession, taskId, "Evaluation timed out");
        message->acknowledge();

        std::exit(EVALUATION_TIMEOUT);
    }

    std::shared_ptr<std::map<std::string, std::string>> outputMap;

    try {
        outputMap = future.get();
    } catch (std::exception & e) {
        replyError(*responseSession, taskId, e.what());
        message->acknowledge();
        return;
    }

    replyOutputs(*responseSession, taskId, *outputMap);
    message->acknowledge();
}

void Worker::replyOutputs(cms::Session & session, int taskId, const std::map<std::string, std::string> & outputMap) {
    logger->logEvaluation(taskId);
    Json::Value outputsJson(Json::objectValue);

    for (const auto &outputEntry : outputMap)
        outputsJson[outputEntry.first] = outputEntry.second;

    Json::Value responseJson;
    responseJson["outputs"] = outputsJson;

    reply(session, taskId, responseJson);
}

void Worker::replyError(cms::Session & session, int taskId, const char * errorMessage) {
    logger->logError(taskId, errorMessage);
    Json::Value errorJson;
    errorJson["error"] = errorMessage;
    reply(session, taskId, errorJson);
}

void Worker::reply(cms::Session & session, int taskId, Json::Value & json) {
    json["taskId"] = taskId;
    auto output = Json::writeString(Json::StreamWriterBuilder(), json);
    responseProducer->send(session.createTextMessage(output));
    logger->logResponse(taskId, json);
}
