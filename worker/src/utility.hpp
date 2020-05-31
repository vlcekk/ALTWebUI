#ifndef ALIB_WEB_UTILITY_HPP
#define ALIB_WEB_UTILITY_HPP

#include <string>
#include <memory>
#include <stdexcept>
#include <abstraction/Value.hpp>
#include <abstraction/ValueHolder.hpp>
#include <registry/Registry.h>


#define ARGUMENTS_NOT_SPECIFIED 2
#define TOO_MANY_ARGS 3
#define EVALUATION_TIMEOUT 4

std::string abstractValueToString(const std::shared_ptr<abstraction::Value> & val);
std::string getTimestamp();

#endif //ALIB_WEB_UTILITY_HPP