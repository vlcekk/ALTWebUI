//
// Created by michael on 2/6/20.
//

#include <registry/Registry.h>
#include "server.hpp"


Server::Server(const utility::string_t & url) : listener(url) {
    listener.support([](const http_request & request) {
        request.reply(200);
    });
}

pplx::task<void> Server::start() {
    return listener.open();
}

pplx::task<void> Server::stop() {
    return listener.close();
}

