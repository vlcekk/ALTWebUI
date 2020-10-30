#include "Worker.hpp"

#include <algorithm>
#include <alib/exception>
#include <future>
#include <memory>
#include <utility>
#include <cms/Connection.h>
#include <cms/ConnectionFactory.h>
#include <json/value.h>
#include <json/json.h>
#include "graph/AlgorithmEvaluator.hpp"


WorkerTimeoutException::WorkerTimeoutException(const std::string &message) : std::runtime_error(message) {}

Worker::Worker(
        std::shared_ptr<IAlgorithmEvaluator> evaluator,
        std::shared_ptr<INodesFromJSONBuilderFactory> nodesFromJSONBuilderFactory)
        : evaluator(std::move(evaluator)),
          nodesFromJSONBuilderFactory(std::move(nodesFromJSONBuilderFactory)),
          timeoutDuration() {};

Worker::~Worker() {
    closeConnection();
}

void Worker::listen(const char * brokerUrl, unsigned int timeout) {
    timeoutDuration = std::chrono::milliseconds(timeout);
    std::unique_ptr<cms::ConnectionFactory> connectionFactory(cms::ConnectionFactory::createCMSConnectionFactory(brokerUrl));
    connection = std::unique_ptr<cms::Connection>(connectionFactory->createConnection());

    // each request message needs to be manually acknowledged once it's processed
    // this is needed so the worker can only receive at most one message at any given moment
    requestSession = std::unique_ptr<cms::Session>(connection->createSession(cms::Session::CLIENT_ACKNOWLEDGE)),
    responseSession = std::unique_ptr<cms::Session>(connection->createSession(cms::Session::AUTO_ACKNOWLEDGE));

    // prefetchSize=1 is need so the worker can only receive one unacknowledged message at a time
    requestQueue = std::unique_ptr<cms::Queue>(requestSession->createQueue("request?consumer.prefetchSize=1"));
    responseQueue = std::unique_ptr<cms::Queue> (responseSession->createQueue("response"));
    requestConsumer = std::unique_ptr<cms::MessageConsumer>(requestSession->createConsumer(requestQueue.get()));
    responseProducer = std::unique_ptr<cms::MessageProducer> (requestSession->createProducer(responseQueue.get()));

    connection->start();

    run = true;
    listenForMessages();
}

void Worker::stopListening() {
    run = false;
    closeConnection();
}

void Worker::closeConnection() {
    if (!connection) return;

    connection->close();

    connection = nullptr;
    requestSession = nullptr;
    responseSession = nullptr;
    requestQueue = nullptr;
    responseQueue = nullptr;
    requestConsumer = nullptr;
    responseProducer = nullptr;
}

void Worker::listenForMessages() {
    while (run) {
        std::unique_ptr<const cms::TextMessage> message(
                dynamic_cast<const cms::TextMessage *>(requestConsumer->receive())
        );

        spdlog::debug("Received message");

        // parse JSON
        Json::Value json;
        std::stringstream stream;
        stream << message->getText();
        stream >> json;

        int taskId = json["taskId"].asInt();

        spdlog::info("Task {}: Decoded", taskId);
        spdlog::debug("{}", message->getText());

        std::packaged_task<std::shared_ptr<std::map<std::string, std::string>>()> task(
                [& json, evaluator = evaluator, nodesFromJSONBuilderFactory = nodesFromJSONBuilderFactory] {
                    auto builder = nodesFromJSONBuilderFactory->createBuilder();
                    auto nodes = builder->withRoot(json).get();
                    return evaluator->evaluate(*nodes);
        });

        auto future = task.get_future();
        std::thread evalThread(std::move(task));

        if (future.wait_for(timeoutDuration) == std::future_status::timeout) {
            // evalThread needs to be detached so the exception can be thrown
            evalThread.detach();

            const char * errorMessage = "Evaluation timed out";
            replyError(*responseSession, taskId, errorMessage);
            message->acknowledge();

            throw WorkerTimeoutException(errorMessage);
        }

        evalThread.join();
        std::shared_ptr<std::map<std::string, std::string>> outputMap;

        try {
            outputMap = future.get();
        } catch (std::exception &e) {
            replyError(*responseSession, taskId, e);
            message->acknowledge();
            continue;
        }

        replyOutputs(*responseSession, taskId, *outputMap);
        message->acknowledge();
    }
}

void Worker::replyOutputs(cms::Session & session, int taskId, const std::map<std::string, std::string> & outputMap) {
    Json::Value outputsJson(Json::objectValue);

    for (const auto &outputEntry : outputMap)
        outputsJson[outputEntry.first] = outputEntry.second;

    Json::Value responseJson;
    responseJson["outputs"] = outputsJson;

    reply(session, taskId, responseJson);
}

void Worker::replyError(cms::Session & session, int taskId, const char * errorMessage) {
    spdlog::info("Task {}: Error: {}", errorMessage);
    Json::Value errorJson;
    errorJson["error"][0] = errorMessage;
    reply(session, taskId, errorJson);
}
void Worker::replyError(cms::Session & session, int taskId, const std::exception& exception) {
	std::ostringstream oss;
	alib::ExceptionHandler::handle ( oss );
	std::string logMessage = oss.str ( );
	std::transform(logMessage.begin(), logMessage.end(), logMessage.begin(), [](char x) { return x == '\n' ? ' ' : x; });

    spdlog::info("Task {}: Error: {}", taskId, logMessage);

    alib::ExceptionHandler::NestedExceptionContainer exceptions;
    alib::ExceptionHandler::handle ( exceptions );
    Json::Value errorJson;
	for ( size_t i = 0; i < exceptions.getExceptions ( ).size ( ); i++ ) {
		errorJson["error"][static_cast<int>(i)] = exceptions.getExceptions()[i].desc.value();
	}

    reply(session, taskId, errorJson);
}

void Worker::reply(cms::Session & session, int taskId, Json::Value & json) {
    json["taskId"] = taskId;
    auto output = Json::writeString(Json::StreamWriterBuilder(), json);
    spdlog::info("Task {}: Replying", taskId);
    spdlog::debug("{}", output);

    responseProducer->send(session.createTextMessage(output));
}
