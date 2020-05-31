#include <iostream>
#include <chrono>
#include <iomanip>
#include "StdoutTaskLogger.hpp"

void StdoutTaskLogger::logRequest(int taskId, const Json::Value & request) {
    std::cout << getTimestamp() << '\t' << "Evaluating task " << taskId << std::endl;
}

void StdoutTaskLogger::logResponse(int taskId, const Json::Value & response) {
    std::cout << getTimestamp() << '\t' << "Replied to task " << taskId << std::endl;
}

void StdoutTaskLogger::logError(int taskId, const char * errorMessage) {
    std::cout << getTimestamp() << '\t' << "Error: " << errorMessage << std::endl;
}

std::string StdoutTaskLogger::getTimestamp() {
    std::string str;
    std::stringstream stream;

    std::time_t time = std::chrono::system_clock::to_time_t(std::chrono::system_clock::now());
    stream << std::put_time(std::localtime( &time ), "%FT%T%z");
    stream >> str;

    return str;
}

void StdoutTaskLogger::logEvaluation(int taskId) {
    std::cout << getTimestamp() << '\t' << "Evaluated task " << taskId << std::endl;
}
