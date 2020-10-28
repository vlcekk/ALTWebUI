#ifndef ALIB_WEB_WORKER_HPP
#define ALIB_WEB_WORKER_HPP

#include <chrono>
#include <cms/Connection.h>
#include <json/value.h>
#include "graph/IAlgorithmEvaluator.hpp"
#include "graph/INodesFromJSONBuilderFactory.hpp"
#include "ITaskLogger.hpp"

class WorkerTimeoutException : public std::runtime_error {
public:
    explicit WorkerTimeoutException(const std::string & message);
};

/**
 * Class representing an individual worker
 */
class Worker {
public:
    explicit Worker(
            std::shared_ptr<IAlgorithmEvaluator> evaluator,
            std::shared_ptr<INodesFromJSONBuilderFactory> nodesFromJSONBuilderFactory,
            std::shared_ptr<ITaskLogger> logger);
    ~Worker();
    /**
     * Connects to the broker and starts synchronously receiveing messages
     * @param brokerUrl url of the broker
     * @param timeout evaluation timeout duration
     */
    void listen(const char * brokerUrl, unsigned int timeout);
    /**
     * Stops listening for messages and closes connection
     */
    void stopListening();

private:
    bool run = false;
    std::shared_ptr<IAlgorithmEvaluator> evaluator;
    std::shared_ptr<INodesFromJSONBuilderFactory> nodesFromJSONBuilderFactory;
    std::shared_ptr<ITaskLogger> logger;
    std::chrono::milliseconds timeoutDuration;
    std::unique_ptr<cms::Connection> connection;
    std::unique_ptr<cms::Session> requestSession, responseSession;
    std::unique_ptr<cms::Queue> requestQueue, responseQueue;
    std::unique_ptr<cms::MessageConsumer> requestConsumer;
    std::unique_ptr<cms::MessageProducer> responseProducer;

    void closeConnection();
    void listenForMessages();
    void replyOutputs(cms::Session & session, int taskId, const std::map<std::string, std::string> & outputMap);
    void replyError(cms::Session & session, int taskId, const char * errorMessage);
    void replyError(cms::Session & session, int taskId, const std::exception& esception);
    void reply(cms::Session & session, int taskId, Json::Value & json);
};

#endif //ALIB_WEB_WORKER_HPP
