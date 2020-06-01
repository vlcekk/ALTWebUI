#ifndef ALIB_WEB_WORKER_DEBUGSTDOUTTASKLOGGER_HPP
#define ALIB_WEB_WORKER_DEBUGSTDOUTTASKLOGGER_HPP

#include "ITaskLogger.hpp"
#include "StdoutTaskLogger.hpp"

class DebugStdoutTaskLogger : public ITaskLogger {
public:
    void logRequest(int taskId, const Json::Value &request) override;

    void logResponse(int taskId, const Json::Value &response) override;

    void logError(int taskId, const char *errorMessage) override;

    void logEvaluation(int taskId) override;

private:
    StdoutTaskLogger logger;
};


#endif //ALIB_WEB_WORKER_DEBUGSTDOUTTASKLOGGER_HPP
