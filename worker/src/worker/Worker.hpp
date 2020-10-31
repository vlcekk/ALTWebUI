#pragma once
#include <chrono>
#include <cms/Connection.h>
#include <json/value.h>
#include "graph/IAlgorithmEvaluator.hpp"
#include "graph/INodesFromJSONBuilderFactory.hpp"
#include "util/logger.hpp"

/**
 * Class representing an individual worker
 */
class Worker {
public:
    /**
     * Connects to the broker. Specify timeout
     *
     * @tparam Duration std::chrono:: time specification of a job timeout
     * @param brokerUrl url of the broker
     * @param timeout evaluation timeout duration
     * @param evaluator
     * @param nodesFromJSONBuilderFactory
     */
    Worker(std::string brokerURL, std::chrono::milliseconds timeout, std::shared_ptr<IAlgorithmEvaluator> evaluator, std::shared_ptr<INodesFromJSONBuilderFactory> nodesFromJSONBuilderFactory);

    ~Worker();

    /** @brief starts synchronously receiveing messages */
    void listen();

private:
    static const int MESSAGE_RECEIVE_TIMEOUT_MS = 1000;
    std::string m_brokerURL;
    std::chrono::milliseconds m_timeout;
    std::shared_ptr<IAlgorithmEvaluator> m_evaluator;
    std::shared_ptr<INodesFromJSONBuilderFactory> m_nodesFromJSONBuilderFactory;
    std::unique_ptr<cms::Connection> m_connection;
    std::unique_ptr<cms::Session> m_requestSession, m_responseSession;
    std::unique_ptr<cms::Queue> m_requestQueue, m_responseQueue;
    std::unique_ptr<cms::MessageConsumer> m_requestConsumer;
    std::unique_ptr<cms::MessageProducer> m_responseProducer;

    void replyOutputs(cms::Session& session, int taskId, const std::map<std::string, std::string>& outputMap);
    void replyError(cms::Session& session, int taskId, const char* errorMessage);
    void replyError(cms::Session& session, int taskId, const std::exception& esception);
    void reply(cms::Session& session, int taskId, Json::Value& json);
};
