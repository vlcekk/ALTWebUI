#ifndef ALIB_WEB_UTILITY_HPP
#define ALIB_WEB_UTILITY_HPP

#include <string>
#include <memory>
#include <stdexcept>
#include <abstraction/Value.hpp>
#include <abstraction/ValueHolder.hpp>
#include <registry/Registry.h>


std::string abstractValueToString(const std::shared_ptr<abstraction::Value> & val);

#endif //ALIB_WEB_UTILITY_HPP