//
// Created by michael on 3/8/20.
//

#include "exception.hpp"

NotImplementedException::NotImplementedException(const char* msg)
    : std::logic_error(msg) {

}