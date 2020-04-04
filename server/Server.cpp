#include <registry/Registry.h>
#include <cpprest/json.h>
#include <json/json.h>
#include <graph/NodesFromJSONBuilder.hpp>
#include <graph/AlgorithmGraphEvaluator.hpp>
#include <graph/topSort.hpp>
#include "Server.hpp"
#include "alibService.hpp"


using namespace web;
using namespace http;

Server::Server(const uri & url) : listener(url) {
    listener.support(methods::GET, [](const http_request & request) {
        http_response response(200);

        // TODO disable this in production
        response.headers().add(U("Access-Control-Allow-Origin"), U("http://localhost:3000"));
        response.set_body(AlibService::getAlgorithmsJSON().toStyledString());

        request.reply(response);
    });

    listener.support(methods::POST, [](const http_request & request) {
        request.extract_json(true).then([=](const json::value & body) {
            http_response response(status_codes::OK);

            Json::Value bodyJson;
            Json::Reader().parse(body.serialize(), bodyJson);

            auto nodeMap = NodesFromJSONBuilder::NodesFromBody(bodyJson);
            auto outputMap = AlgorithmGraphEvaluator(topSort(*nodeMap)).evaluate();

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

