#ifndef ALIB_WEB_SERVER_HPP
#define ALIB_WEB_SERVER_HPP

#include <cpprest/http_listener.h>

class Server {
public:
    explicit Server(const utility::string_t & url);

    pplx::task<void> start();

    pplx::task<void> stop();

private:
    web::http::experimental::listener::http_listener listener;
};


#endif //ALIB_WEB_SERVER_HPP
