#ifndef ALIB_WEB_WORKER_DEBUGSTDOUTLOGGER_HPP
#define ALIB_WEB_WORKER_DEBUGSTDOUTLOGGER_HPP

#include "ITaskLogger.hpp"
#include "StdoutTaskLogger.hpp"

class DebugStdoutLogger : public ITaskLogger {
public:
    void logRequest(int taskId, const Json::Value &request) override;

    void logResponse(int taskId, const Json::Value &response) override;

    void logError(int taskId, const char *errorMessage) override;

    void logEvaluation(int taskId) override;

private:
    StdoutTaskLogger logger;
};


#endif //ALIB_WEB_WORKER_DEBUGSTDOUTLOGGER_HPP
