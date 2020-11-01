#pragma once
#include <stdexcept>

class NotImplementedException : public std::logic_error {
public:
    explicit NotImplementedException(const char* msg);
};
