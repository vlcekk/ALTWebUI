#include <cms/Connection.h>
#include <cms/ConnectionFactory.h>
#include <csignal>
#include <json/json.h>
#include <json/value.h>
#include <memory>
#include <utility>
#include "runner.hpp"
#include "worker.hpp"

volatile sig_atomic_t g_exit = 0;

namespace impl {

Json::Value parseJson(const std::string& jsonText)
{
    Json::Value json;
    std::stringstream ss;
    ss << jsonText;
    ss >> json;
    return json;
}

} /* namespace impl */

Worker::Worker(std::string brokerURL, std::chrono::milliseconds timeout, std::filesystem::path evaluatorPath)
    : m_brokerURL(std::move(brokerURL))
    , m_timeout(std::move(timeout))
    , m_evaluatorPath(std::move(evaluatorPath))
    , m_connection(cms::ConnectionFactory::createCMSConnectionFactory(m_brokerURL)->createConnection())
    // each request message needs to be manually acknowledged once it's processed, this is needed so the worker can only receive at most one message at any given moment
    , m_requestSession(m_connection->createSession(cms::Session::CLIENT_ACKNOWLEDGE))
    , m_responseSession(m_connection->createSession(cms::Session::AUTO_ACKNOWLEDGE))
    // prefetchSize=1 is need so the worker can only receive one unacknowledged message at a time
    , m_requestQueue(m_requestSession->createQueue("EvaluateGraph?consumer.prefetchSize=1"))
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
            cms::Message* msg = m_requestConsumer->receive(MESSAGE_RECEIVE_TIMEOUT_MS);
            if (msg == nullptr && g_exit == 1) {
                break;
            } else if (msg == nullptr) {
                continue;
            }

            message.reset(dynamic_cast<const cms::TextMessage*>(msg));
        }

        spdlog::debug("Received message at queue '{}'", m_requestQueue->getQueueName());
        if (message.get() == nullptr) {
            spdlog::warn("Not a cms::TextMessage");
            message->acknowledge();
            continue;
        }

        auto taskId = message->getLongProperty("TaskID");

        spdlog::info("{}: Decoded message '{}'", taskId, m_requestQueue->getQueueName());
        spdlog::debug("{}: {}", taskId, message->getText());

        auto [resultType, resultJsonText] = evaluate(m_timeout, message->getText(), m_evaluatorPath);

        Json::Value reply;
        if (resultType == ResultType::TIMEOUT) {
            reply = Json::objectValue;
            reply["error"][0] = "Time limit exceeded.";

            spdlog::warn("{}: Evaluator timeouted", taskId);
            spdlog::warn("{}: {}", taskId, message->getText());
        } else if (resultType == ResultType::SIGNAL) {
            reply = Json::objectValue;
            reply["error"][0] = "Internal error. Something went bad on our side.";

            spdlog::error("{}: Evaluator was terminated with a non-timeout signal", taskId);
            spdlog::error("{}: {}", taskId, message->getText());
        } else if (resultType == ResultType::EXIT) {
            reply = impl::parseJson(resultJsonText);
        }

        auto output = Json::writeString(Json::StreamWriterBuilder(), reply);
        spdlog::debug("{}: Sending reply", taskId);
        spdlog::debug("{}: {}", taskId, output);

        std::unique_ptr<cms::TextMessage> replyMessage(m_responseSession->createTextMessage(output));
        replyMessage->setLongProperty("TaskID", taskId);
        m_responseProducer->send(replyMessage.get());

        message->acknowledge();
        spdlog::debug("{}: Reply sent", taskId);
        spdlog::info("{}: Acknowledged", taskId);
    }
}
