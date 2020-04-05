#ifndef ALIB_WEB_WORKER_HPP
#define ALIB_WEB_WORKER_HPP

#include <zmq.hpp>
#include <json/json.h>
#include "graph/NodesFromJSONBuilder.hpp"
#include "graph/AlgorithmGraphEvaluator.hpp"
#include "graph/topSort.hpp"


class Worker {
public:
    explicit Worker(zmq::context_t & context)
        : repSocket(context, ZMQ_REP) {}


    void connect(const std::string & sockAddr) {
        repSocket.connect(sockAddr);
    }

    void run() {
        Json::Reader jsonReader;
        Json::FastWriter jsonWriter;

        while (repSocket.connected()) {
            zmq::message_t message;
            repSocket.recv(&message);


            Json::Value json;
            std::string jsonString = static_cast<char *>(message.data());
            jsonReader.parse(jsonString, json);

            auto nodeMap = NodesFromJSONBuilder::NodesFromBody(json["payload"]);
            auto outputMap = AlgorithmGraphEvaluator(topSort(*nodeMap)).evaluate();

            Json::Value outputJson;
            for (const auto & outputEntry : *outputMap)
                outputJson[outputEntry.first] = outputEntry.second;

            json["payload"] = outputJson;
            auto output = jsonWriter.write(json);

            zmq::message_t response(output.c_str(), output.size());
            repSocket.send(response);
        }
    }

    void stop() {
        repSocket.close();
    }

private:
    zmq::socket_t repSocket;
};


#endif //ALIB_WEB_WORKER_HPP
