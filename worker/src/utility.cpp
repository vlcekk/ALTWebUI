#include "utility.hpp"
#include <chrono>
#include <iomanip>

std::string abstractValueToString(const std::shared_ptr<abstraction::Value> & val) {
    std::shared_ptr<abstraction::OperationAbstraction> op = abstraction::Registry::getValuePrinterAbstraction(
            val->getType());

    std::ostringstream oss;
    op->attachInput(val, 0);
    op->attachInput(std::make_shared<abstraction::ValueHolder<std::ostream &>>(oss, false), 1);
    if (!op->eval())
        throw std::logic_error("Could not convert value to string");
    return oss.str();
}

std::string getTimestamp() {
    std::string str;
    std::stringstream stream;

    std::time_t time = std::chrono::system_clock::to_time_t(std::chrono::system_clock::now());
    stream << std::put_time(std::localtime( &time ), "%FT%T%z");
    stream >> str;

    return str;
}