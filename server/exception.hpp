#ifndef ALIB_WEB_EXCEPTION_HPP
#define ALIB_WEB_EXCEPTION_HPP

#include <stdexcept>


class NotImplementedException : public std::logic_error {
public:
    explicit NotImplementedException(const char * msg) : std::logic_error(msg) {}
};


#endif //ALIB_WEB_EXCEPTION_HPP
