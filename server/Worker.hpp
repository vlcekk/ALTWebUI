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
            auto & payload = json["payload"];

            auto nodeMap = NodesFromJSONBuilder::NodesFromBody(payload);
            auto outputMap = AlgorithmGraphEvaluator(topSort(*nodeMap)).evaluate();

            for (const auto & outputEntry : *outputMap)
                payload[outputEntry.first] = outputEntry.second;

            auto output = jsonWriter.write(json);

            // response size is response string length + null terminating byte
            zmq::message_t response(output.c_str(), output.size() + 1);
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
