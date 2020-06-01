#include <iostream>
#include "DebugStdoutTaskLogger.hpp"

void DebugStdoutTaskLogger::logRequest(int taskId, const Json::Value & request) {
    logger.logRequest(taskId, request);
    std::cout << request << std::endl;
}

void DebugStdoutTaskLogger::logResponse(int taskId, const Json::Value & response) {
    logger.logResponse(taskId, response);
    std::cout << response << std::endl;
}

void DebugStdoutTaskLogger::logError(int taskId, const char * errorMessage) {
    logger.logError(taskId, errorMessage);
}

void DebugStdoutTaskLogger::logEvaluation(int taskId) {
    logger.logEvaluation(taskId);
}
