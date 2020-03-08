#ifndef ALIB_WEB_ALGORITHMGRAPH_HPP
#define ALIB_WEB_ALGORITHMGRAPH_HPP

#include <exception>
#include <map>
#include <memory>
#include <utility>
#include <cpprest/json.h>
#include <abstraction/ValueHolder.hpp>
#include <environment/Environment.h>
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
    explicit AlgorithmGraph(web::json::object json) {
        std::map<std::string, std::shared_ptr<AbstractNode>> nodeMap;

        try {
            auto & algorithmNodes = json["algorithmNodes"].as_object();
            auto & automatons = json["inputs"]["automatons"].as_object();
            auto & strings = json["inputs"]["strings"].as_object();
            auto & outputs = json["outputs"].as_object();
            auto & edges = json["edges"].as_array();

            createNodes<AlgorithmNode>(nodeMap, algorithmNodes);
            createNodes<AutomatonNode>(nodeMap, automatons);
            createNodes<StringNode>(nodeMap, strings);
            createNodes<OutputNode>(nodeMap, outputs);

            linkNodes(nodeMap, edges);
        } catch (const web::json::json_exception & e) {
            std::cerr << e.what() << std::endl;
            throw GraphException("Invalid JSON format");
        }

        nodes.reserve(nodeMap.size());
        topSort(nodeMap);
    }

    std::shared_ptr<std::map<std::string, std::string>> evaluate() {
        cli::Environment environment;
        auto outputMap = std::make_shared<std::map<std::string, std::string>>();

        for (const auto & node : nodes){
            node->evaluate(environment);

            if (!node->isOutput()) continue;

            (*outputMap)[node->getId()] = node->getResult();
        }

        return outputMap;
    }

private:
    ext::vector<std::shared_ptr<AbstractNode>> nodes;

    template <class T>
    static void createNodes(std::map<std::string, std::shared_ptr<AbstractNode>> & nodeMap, web::json::object & nodesJson) {
        for (auto & nodeJson : nodesJson) {
            const auto & id = nodeJson.first;
            auto & nodeObject = nodeJson.second.as_object();

            std::shared_ptr<AbstractNode> node = std::make_shared<T>(id, nodeObject);
            nodeMap[id] = node;
        }
    }

    static void linkNodes(std::map<std::string, std::shared_ptr<AbstractNode>> & nodeMap, web::json::array & edgesJson) {
        for (auto & edgeJson : edgesJson) {
            const auto & startNodeId = edgeJson["from"].as_string();
            const auto & endNodeId = edgeJson["to"].as_string();
            const auto & paramIndex = edgeJson["paramIndex"].as_integer();

            const auto & startNodeIterator = nodeMap.find(startNodeId);
            const auto & endNodeIterator = nodeMap.find(endNodeId);

            if (startNodeIterator == nodeMap.end()) throw GraphException("Node '" + startNodeId + "' doesn't exist");
            if (endNodeIterator == nodeMap.end()) throw GraphException("Node '" + endNodeId + "' doesn't exist");

            startNodeIterator->second->createEdge(endNodeIterator->second, paramIndex);
        }
    }

    void topSort(std::map<std::string, std::shared_ptr<AbstractNode>> & nodeMap) {
        for (const auto & nodeEntry : nodeMap) {
            const auto & node = nodeEntry.second;

            if (node->getDegree() != 0) continue;

            for (const Edge & edge : node->getEdges())
                edge.getNode()->decrementDegree();

            nodes.push_back(node);
            nodeMap.erase(nodeEntry.first);

            return topSort(nodeMap);
        }

        if (!nodeMap.empty()) throw GraphException("Graph cycle detected");
    }
};


#endif //ALIB_WEB_ALGORITHMGRAPH_HPP
