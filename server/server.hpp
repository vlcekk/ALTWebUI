#ifndef ALIB_WEB_SERVER_HPP
#define ALIB_WEB_SERVER_HPP

#include <cpprest/http_listener.h>

using namespace web;
using namespace http;
using namespace experimental::listener;

class Server {
public:
    Server(const utility::string_t & url);

    pplx::task<void> start();

    pplx::task<void> stop();

private:
    http_listener listener;
};


#endif //ALIB_WEB_SERVER_HPP
