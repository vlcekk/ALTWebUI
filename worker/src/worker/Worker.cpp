#include "Worker.hpp"
#include <alib/exception>
#include <cms/Connection.h>
#include <cms/ConnectionFactory.h>
#include <csignal>
#include <future>
#include <json/json.h>
#include <json/value.h>
#include <memory>
#include <utility>
#include "graph/AlgorithmEvaluator.hpp"

volatile sig_atomic_t g_exit = 0;

Worker::Worker(std::string brokerURL, std::chrono::milliseconds timeout, std::shared_ptr<IAlgorithmEvaluator> evaluator, std::shared_ptr<INodesFromJSONBuilderFactory> nodesFromJSONBuilderFactory)
    : m_brokerURL(std::move(brokerURL))
    , m_timeout(std::move(timeout))
    , m_evaluator(std::move(evaluator))
    , m_nodesFromJSONBuilderFactory(std::move(nodesFromJSONBuilderFactory))
    , m_connection(cms::ConnectionFactory::createCMSConnectionFactory(m_brokerURL)->createConnection())
    // each request message needs to be manually acknowledged once it's processed, this is needed so the worker can only receive at most one message at any given moment
    , m_requestSession(m_connection->createSession(cms::Session::CLIENT_ACKNOWLEDGE))
    , m_responseSession(m_connection->createSession(cms::Session::AUTO_ACKNOWLEDGE))
    // prefetchSize=1 is need so the worker can only receive one unacknowledged message at a time
    , m_requestQueue(m_requestSession->createQueue("request?consumer.prefetchSize=1"))
    , m_responseQueue(m_responseSession->createQueue("response"))
    , m_requestConsumer(m_requestSession->createConsumer(m_requestQueue.get()))
    , m_responseProducer(m_requestSession->createProducer(m_responseQueue.get()))
{

}

Worker::~Worker()
{
    m_connection->close();
}

void Worker::listen()
{
    m_connection->start();

    // Install sighandler for SIGTERM
    struct sigaction sigact;
    memset(&sigact, 0, sizeof(sigact));
    sigact.sa_handler = [](int) { g_exit = 1; };
    sigact.sa_flags = SA_SIGINFO;
    sigaction(SIGTERM, &sigact, nullptr);

    while (true) {
        std::unique_ptr<const cms::TextMessage> message;

        {
            cms::Message *msg = m_requestConsumer->receive(MESSAGE_RECEIVE_TIMEOUT_MS);
            if (msg == nullptr && g_exit == 1) {
                break;
            } else if (msg == nullptr) {
                continue;
            }

            message.reset(dynamic_cast<const cms::TextMessage *>(msg));
        }

        spdlog::debug("Received message");
        if (message.get() == nullptr) {
            spdlog::warn("Not a cms::TextMessage");
            message->acknowledge();
            continue;
        }

        // parse JSON
        Json::Value json;

        {
            std::stringstream stream;
            stream << message->getText();
            stream >> json;
        }

        int taskId = json["taskId"].asInt();

        spdlog::info("Task {}: Decoded", taskId);
        spdlog::debug("{}", message->getText());

        std::packaged_task<std::shared_ptr<std::map<std::string, std::string>>()> task(
            [&json, evaluator = m_evaluator, nodesFromJSONBuilderFactory = m_nodesFromJSONBuilderFactory] {
                auto builder = nodesFromJSONBuilderFactory->createBuilder();
                auto nodes = builder->withRoot(json).get();
                return evaluator->evaluate(*nodes);
            });

        auto future = task.get_future();
        std::thread evalThread(std::move(task));

        if (future.wait_for(m_timeout) == std::future_status::timeout) {
            // evalThread needs to be detached so the exception can be thrown
            evalThread.detach();

            const char* errorMessage = "Evaluation timed out";
            replyError(*m_responseSession, taskId, errorMessage);
            message->acknowledge();

            throw std::runtime_error(errorMessage);
        }

        evalThread.join();
        std::shared_ptr<std::map<std::string, std::string>> outputMap;

        try {
            outputMap = future.get();
        } catch (std::exception& e) {
            replyError(*m_responseSession, taskId, e);
            message->acknowledge();
            continue;
        }

        replyOutputs(*m_responseSession, taskId, *outputMap);
        message->acknowledge();
    }
}

void Worker::replyOutputs(cms::Session& session, int taskId, const std::map<std::string, std::string>& outputMap)
{
    Json::Value outputsJson(Json::objectValue);

    for (const auto& outputEntry : outputMap)
        outputsJson[outputEntry.first] = outputEntry.second;

    Json::Value responseJson;
    responseJson["outputs"] = outputsJson;

    reply(session, taskId, responseJson);
}

void Worker::replyError(cms::Session& session, int taskId, const char* errorMessage)
{
    spdlog::info("Task {}: Error: {}", errorMessage);
    Json::Value errorJson;
    errorJson["error"][0] = errorMessage;
    reply(session, taskId, errorJson);
}
void Worker::replyError(cms::Session& session, int taskId, const std::exception& exception)
{
    std::ostringstream oss;
    alib::ExceptionHandler::handle(oss);
    std::string logMessage = oss.str();
    std::transform(logMessage.begin(), logMessage.end(), logMessage.begin(), [](char x) { return x == '\n' ? ' ' : x; });

    spdlog::info("Task {}: Error: {}", taskId, logMessage);

    alib::ExceptionHandler::NestedExceptionContainer exceptions;
    alib::ExceptionHandler::handle(exceptions);
    Json::Value errorJson;
    for (size_t i = 0; i < exceptions.getExceptions().size(); i++) {
        errorJson["error"][static_cast<int>(i)] = exceptions.getExceptions()[i].desc.value();
    }

    reply(session, taskId, errorJson);
}

void Worker::reply(cms::Session& session, int taskId, Json::Value& json)
{
    json["taskId"] = taskId;
    auto output = Json::writeString(Json::StreamWriterBuilder(), json);
    spdlog::info("Task {}: Replying", taskId);
    spdlog::debug("{}", output);

    m_responseProducer->send(session.createTextMessage(output));
}
