//
// Created by michael on 2/6/20.
//

#include <registry/Registry.h>
#include "server.hpp"
#include "alibservice.hpp"


Server::Server(const utility::string_t & url) : listener(url) {
    listener.support([](const http_request & request) {
        http_response response(200);

        // TODO disable this in production
        response.headers().add(U("Access-Control-Allow-Origin"), U("*"));
        response.set_body(AlibService::getAlgorithmsJSON());

        request.reply(response);
    });
}

pplx::task<void> Server::start() {
    return listener.open();
}

pplx::task<void> Server::stop() {
    return listener.close();
}

