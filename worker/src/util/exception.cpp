#include "exception.hpp"

NotImplementedException::NotImplementedException(const char* msg)
    : std::logic_error(msg) {

}