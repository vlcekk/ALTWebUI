#ifndef ALIB_WEB_WORKER_ITASKLOGGER_HPP
#define ALIB_WEB_WORKER_ITASKLOGGER_HPP

#include <json/json.h>

class ITaskLogger {
public:
    virtual void logRequest(int taskId, const Json::Value & request) = 0;

    virtual void logEvaluation(int taskId) = 0;

    virtual void logResponse(int taskId, const Json::Value & response) = 0;

    virtual void logError(int taskId, const char * errorMessage) = 0;
};

#endif //ALIB_WEB_WORKER_ITASKLOGGER_HPP
