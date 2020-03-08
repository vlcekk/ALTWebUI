//
// Created by michael on 3/5/20.
//

#ifndef ALIB_WEB_ALGORITHMGRAPH_HPP
#define ALIB_WEB_ALGORITHMGRAPH_HPP

#include <exception>
#include <map>
#include <memory>
#include <utility>
#include <cpprest/json.h>
#include <abstraction/ValueHolder.hpp>
#include "abstractnode.hpp"
#include "automatonnode.hpp"
#include "stringnode.hpp"
#include "algorithmnode.hpp"
#include "outputnode.hpp"
#include "edge.hpp"


class GraphException : public std::logic_error {
public:
    explicit GraphException(const std::string & msg) : std::logic_error(msg) {}
};

class AlgorithmGraph {
public:
    explicit AlgorithmGraph(web::json::object json) : nodes() {
        auto & algorithmNodes = json["algorithmNodes"].as_object();
        auto & automatons = json["inputs"]["automatons"].as_object();
        auto & strings = json["inputs"]["strings"].as_object();
        auto & outputs = json["outputs"].as_object();
        auto & edges = json["edges"].as_array();

        createNodes<AlgorithmNode>(algorithmNodes);
        createNodes<AutomatonNode>(automatons);
        createNodes<StringNode>(strings);
        createNodes<OutputNode>(outputs);

        linkNodes(edges);
    }

private:
    std::map<std::string, std::shared_ptr<AbstractNode>> nodes;

    template <class T>
    void createNodes(web::json::object & nodesJson) {
        for (auto & nodeJson : nodesJson) {
            const auto & id = nodeJson.first;
            auto & nodeObject = nodeJson.second.as_object();

            std::shared_ptr<AbstractNode> node = std::make_shared<T>(nodeObject);
            nodes[id] = node;
        }
    }

    void linkNodes(web::json::array & edgesJson) {
        for (auto & edgeJson : edgesJson) {
            const auto & startNodeId = edgeJson["from"].as_string();
            const auto & endNodeId = edgeJson["to"].as_string();
            const auto & paramIndex = edgeJson["paramIndex"].as_integer();

            const auto & startNodeIterator = nodes.find(startNodeId);
            const auto & endNodeIterator = nodes.find(endNodeId);

            if (startNodeIterator == nodes.end()) throw GraphException("Node '" + startNodeId + "' doesn't exist");
            if (endNodeIterator == nodes.end()) throw GraphException("Node '" + endNodeId + "' doesn't exist");

            startNodeIterator->second->createEdge(endNodeIterator->second, paramIndex);
        }
    }
};


#endif //ALIB_WEB_ALGORITHMGRAPH_HPP
