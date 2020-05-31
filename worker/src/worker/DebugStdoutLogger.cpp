#include <iostream>
#include "DebugStdoutLogger.hpp"

void DebugStdoutLogger::logRequest(int taskId, const Json::Value & request) {
    logger.logRequest(taskId, request);
    std::cout << request << std::endl;
}

void DebugStdoutLogger::logResponse(int taskId, const Json::Value & response) {
    logger.logResponse(taskId, response);
    std::cout << response << std::endl;
}

void DebugStdoutLogger::logError(int taskId, const char * errorMessage) {
    logger.logError(taskId, errorMessage);
}

void DebugStdoutLogger::logEvaluation(int taskId) {
    logger.logEvaluation(taskId);
}
