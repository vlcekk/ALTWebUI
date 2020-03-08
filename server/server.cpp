#include <registry/Registry.h>
#include <cpprest/json.h>
#include "server.hpp"
#include "alibservice.hpp"
#include "./graph/algorithmgraph.hpp"


using namespace web;
using namespace http;

Server::Server(const utility::string_t & url) : listener(url) {
    listener.support(methods::GET, [](const http_request & request) {
        http_response response(200);

        // TODO disable this in production
        response.headers().add(U("Access-Control-Allow-Origin"), U("http://localhost:3000"));
        response.set_body(AlibService::getAlgorithmsJSON());

        request.reply(response);
    });

    listener.support(methods::POST, [](const http_request & request) {
        request.extract_json(true).then([=](const json::value & body) {
            http_response response(status_codes::OK);

            auto outputMap = AlgorithmGraph(body.as_object()).evaluate();

            json::value outputJson;

            for (const auto & outputEntry : *outputMap)
                outputJson[outputEntry.first] = json::value::string(outputEntry.second);

            // TODO disable this in production
            response.headers().add(U("Access-Control-Allow-Origin"), U("http://localhost:3000"));
            response.set_body(outputJson);

            request.reply(response);
        });
    });
}

pplx::task<void> Server::start() {
    return listener.open();
}

pplx::task<void> Server::stop() {
    return listener.close();
}

