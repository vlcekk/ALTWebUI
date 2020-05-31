#ifndef ALIB_WEB_WORKER_STDOUTTASKLOGGER_HPP
#define ALIB_WEB_WORKER_STDOUTTASKLOGGER_HPP

#include "ITaskLogger.hpp"

class StdoutTaskLogger : public ITaskLogger {
public:
    void logRequest(int taskId, const Json::Value &request) override;

    void logResponse(int taskId, const Json::Value &response) override;

    void logEvaluation(int taskId) override;

    void logError(int taskId, const char *errorMessage) override;

private:
    static std::string getTimestamp();
};


#endif //ALIB_WEB_WORKER_STDOUTTASKLOGGER_HPP
