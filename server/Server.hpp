#ifndef ALIB_WEB_SERVER_HPP
#define ALIB_WEB_SERVER_HPP

#include <map>
#include <cpprest/http_listener.h>
#include <cpprest/http_msg.h>

class Server {
public:
    explicit Server(const utility::string_t & url);

    pplx::task<void> start();

    pplx::task<void> stop();

private:
    web::http::experimental::listener::http_listener listener;
    std::map<int, web::http::http_request> requestMap;
};


#endif //ALIB_WEB_SERVER_HPP
