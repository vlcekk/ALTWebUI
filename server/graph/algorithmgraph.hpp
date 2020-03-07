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

        for (auto & inputJson : automatons) {
            const auto & id = inputJson.first;
            auto & nodeObject = inputJson.second.as_object();

            std::shared_ptr<AbstractNode> node = std::make_shared<AbstractNode>(, 0);
            auto value = std::make_shared<abstraction::ValueHolder<std::string>>(
                    std::string(nodeObject["value"].as_string()), true);
            node->setParam(value, 0);
            node->setTemplateParam("automaton::Automaton", 0);

            nodes[id] = node;

            createChildNodes(node, nodeObject["edgesOut"].as_array(), algorithmNodes, outputs);
        }

        for (auto & inputJson : strings) {
            const auto & id = inputJson.first;
            auto & nodeObject = inputJson.second.as_object();

            std::shared_ptr<AbstractNode> node = std::make_shared<AbstractNode>(AbstractNode("string::Compose", 0));


            createChildNodes(node, nodeObject["edgesOut"].as_array(), algorithmNodes, outputs);
        }

    }

private:
    std::map<std::string, std::shared_ptr<AbstractNode>> nodes;

    void createChildNodes(const std::shared_ptr<AbstractNode> & node, web::json::array & edgesJson,
                          web::json::object & algorithmNodes,
                          web::json::object & outputNodes) {
        for (auto & edgeJson : edgesJson) {
            const auto & childId = edgeJson["nodeId"].as_string();
            const auto & paramIndex = edgeJson["paramIndex"].as_integer();
            bool isOutput = false;

            auto & childJson = algorithmNodes[childId];
            if (childJson.is_null()) {
                childJson = outputNodes[childId];
                isOutput = true;
            }

            auto getNodeResult = getOrCreateNode(childId, childJson.as_object());
            auto childNode = getNodeResult.first;

            node->addEdgeOut(std::make_shared<Edge>(childNode, paramIndex));

            // don't create childNodes for output node or if the childNode already existed
            if (isOutput || !getNodeResult.second) continue;

            auto & childEdgesJson = childJson["edgesOut"].as_array();

            if (childEdgesJson.size() == 0) throw GraphException("Algorithm node: '" + childId + "' has unused output");

            createChildNodes(childNode, childJson["edgesOut"].as_array(), algorithmNodes, outputNodes);
        }
    }

    std::pair<std::shared_ptr<AbstractNode>, bool> getOrCreateNode(const std::string & id, web::json::object & nodeJson) {
        bool isNew = false;
        std::shared_ptr<AbstractNode> childNode;

        const auto & nodeIterator = nodes.find(id);

        if (nodeIterator == nodes.end()) {
            auto & nameJson = nodeJson["name"];
            childNode = std::make_shared<AbstractNode>(nameJson.is_null() ? "" : nameJson.as_string(), nodeJson["degree"].as_integer());
            nodes[id] = childNode;
            isNew = true;
        }
        else childNode = nodeIterator->second;

        return std::pair<std::shared_ptr<AbstractNode>, bool>(childNode, isNew);
    }
};


#endif //ALIB_WEB_ALGORITHMGRAPH_HPP
