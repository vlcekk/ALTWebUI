#pragma once
#include <chrono>
#include <cms/Connection.h>
#include <filesystem>
#include <json/value.h>
#include "logger.hpp"

/**
 * Class representing an individual worker
 */
class Worker {
public:
    /**
     * Connects to the broker. Specify timeout
     *
     * @param brokerUrl url of the broker
     * @param timeout evaluation timeout duration
     */
    Worker(std::string brokerURL, std::chrono::milliseconds timeout, std::filesystem::path evaluatorPath);

    ~Worker();

    /** @brief starts synchronously receiveing messages */
    void listen();

private:
    static const int MESSAGE_RECEIVE_TIMEOUT_MS = 1000;
    std::string m_brokerURL;
    std::chrono::milliseconds m_timeout;
    std::filesystem::path m_evaluatorPath;
    std::unique_ptr<cms::Connection> m_connection;
    std::unique_ptr<cms::Session> m_requestSession, m_responseSession;
    std::unique_ptr<cms::Queue> m_requestQueue, m_responseQueue;
    std::unique_ptr<cms::MessageConsumer> m_requestConsumer;
    std::unique_ptr<cms::MessageProducer> m_responseProducer;
};
