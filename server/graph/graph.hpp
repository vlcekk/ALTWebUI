//
// Created by michael on 3/5/20.
//

#ifndef ALIB_WEB_GRAPH_HPP
#define ALIB_WEB_GRAPH_HPP

#include <map>
#include <memory>
#include <utility>
#include <cpprest/json.h>
#include "node.hpp"
#include "edge.hpp"


class Graph {
public:
    Graph(web::json::object & json) : nodes() {
        auto & jsonNodes = json["nodes"].as_object();
        auto & automatons = json["values"]["automatons"].as_object();
        auto & strings = json["values"]["string"].as_object();

        createNodes(jsonNodes);
    }

private:
    std::map<std::string, std::shared_ptr<Node>> nodes;

    void createNodes(web::json::object & jsonNodes) {
        for (auto & jsonNode : jsonNodes) {
            const auto & id = jsonNode.first;
            auto & nodeObject = jsonNode.second.as_object();

            auto & nodeType = nodeObject["nodeType"].as_string();

            nodes[id] = std::make_shared<Node>(Node(nodeObject["name"].as_string()));
        }

        linkNodes(jsonNodes);
    }

    void linkNodes(web::json::object & jsonNodes) {
        for (auto & jsonNode : jsonNodes) {
            const auto & id = jsonNode.first;
            auto & nodeObject = jsonNode.second.as_object();

            auto node = nodes[id];
            auto & edgesOut = nodeObject["edgesOut"].as_array();

            for (auto & jsonEdge : edgesOut) {
                const auto & drainId = jsonEdge["nodeId"].as_string();
                const auto & paramIndex = jsonEdge["paramIndex"].as_integer();

                auto drainNode = nodes[drainId];
                auto edge = std::make_shared<Edge>(Edge(node, drainNode, paramIndex));

                node->addEdgeOut(edge);
                drainNode->addEdgeIn(edge);
            }
        }
    }
};


#endif //ALIB_WEB_GRAPH_HPP
