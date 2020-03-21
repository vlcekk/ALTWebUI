//
// Created by michael on 3/9/20.
//

#ifndef ALIB_WEB_NODESFROMJSONBUILDER_HPP
#define ALIB_WEB_NODESFROMJSONBUILDER_HPP

#include <string>
#include <map>
#include <utility>
#include <memory>
#include <stdexcept>
#include <cpprest/json.h>
#include "AbstractNode.hpp"
#include "AlgorithmNode.hpp"
#include "AutomatonNode.hpp"
#include "StringNode.hpp"
#include "OutputNode.hpp"
#include "AutomatonOutputNode.hpp"
#include "DotOutputNode.hpp"


class NodesFromJSONBuilderException : public std::logic_error {
public:
    explicit NodesFromJSONBuilderException(const std::string & msg) : std::logic_error(msg) {}
};

class INodesFromJSONBuilder {
public:
    virtual INodesFromJSONBuilder & withAutomatons(web::json::object & automatonsJson) = 0;

    virtual INodesFromJSONBuilder & withStrings(web::json::object & stringNodesJson) = 0;

    virtual INodesFromJSONBuilder & withAlgorithmNodes(web::json::object & algorithmNodesJson) = 0;

    virtual INodesFromJSONBuilder & withOutputs(web::json::object & outputsJson) = 0;

    virtual INodesFromJSONBuilder & withAutomatonOutputs(web::json::object & outputsJson) = 0;

    virtual INodesFromJSONBuilder & withDotOutputs(web::json::object & outputsJson) = 0;

    virtual INodesFromJSONBuilder & withEdges(web::json::array & edgesJson) = 0;

    virtual std::shared_ptr<std::map<std::string, std::shared_ptr<AbstractNode>>> get() = 0;
};

class NodesFromJSONBuilder : public INodesFromJSONBuilder {
public:
    NodesFromJSONBuilder() : nodes(std::make_shared<std::map<std::string, std::shared_ptr<AbstractNode>>>()) {}

    static std::shared_ptr<std::map<std::string, std::shared_ptr<AbstractNode>>> NodesFromBody(web::json::object body) {
        auto & automatonInputs = body["automatonInputs"].as_object();
        auto & stringInputs = body["stringInputs"].as_object();
        auto & algorithmNodes = body["algorithmNodes"].as_object();
        auto & outputs = body["outputs"].as_object();
        auto & automatonOutputs = body["automatonOutputs"].as_object();
        auto & dotOutputs = body["dotOutputs"].as_object();
        auto & edges = body["edges"].as_array();

        return NodesFromJSONBuilder()
                .withAutomatons(automatonInputs)
                .withStrings(stringInputs)
                .withAlgorithmNodes(algorithmNodes)
                .withOutputs(outputs)
                .withAutomatonOutputs(automatonOutputs)
                .withDotOutputs(dotOutputs)
                .withEdges(edges)
                .get();
    }

    INodesFromJSONBuilder & withAutomatons(web::json::object & automatonsJson) override {
        createNodes<AutomatonNode>(automatonsJson);
        return *this;
    }

    INodesFromJSONBuilder & withStrings(web::json::object & stringNodesJson) override {
        createNodes<StringNode>(stringNodesJson);
        return *this;
    }

    INodesFromJSONBuilder & withAlgorithmNodes(web::json::object & algorithmNodesJson) override {
        createNodes<AlgorithmNode>(algorithmNodesJson);
        return *this;
    }

    INodesFromJSONBuilder & withOutputs(web::json::object & outputsJson) override {
        createNodes<OutputNode>(outputsJson);
        return *this;
    }

    INodesFromJSONBuilder & withAutomatonOutputs(web::json::object & automatonOutputsJson) override {
        createNodes<AutomatonOutputNode>(automatonOutputsJson);
        return *this;
    }

    INodesFromJSONBuilder & withDotOutputs(web::json::object & dotOutputsJson) override {
        createNodes<DotOutputNode>(dotOutputsJson);
        return *this;
    }

    INodesFromJSONBuilder & withEdges(web::json::array & edgesJson) override {
        linkNodes(edgesJson);
        return *this;
    }

    [[nodiscard]] std::shared_ptr<std::map<std::string, std::shared_ptr<AbstractNode>>> get() override {
        return nodes;
    }

private:
    std::shared_ptr<std::map<std::string, std::shared_ptr<AbstractNode>>> nodes;

    template <class NodeType>
    void createNodes(web::json::object & nodesJson) {
        try {
            for (auto & nodeJson : nodesJson) {
                const auto & id = nodeJson.first;
                auto & nodeObject = nodeJson.second.as_object();

                (*nodes)[id] = std::make_shared<NodeType>(id, nodeObject);;
            }
        }
        catch (web::json::json_exception & e) {
            std::cerr << e.what() << std::endl;
            throw NodesFromJSONBuilderException("Invalid nodes JSON");
        }
    }

    void linkNodes(web::json::array & edgesJson) {
        try {
            for (auto & edgeJson : edgesJson) {
                const auto & startNodeId = edgeJson["from"].as_string();
                const auto & endNodeId = edgeJson["to"].as_string();
                const auto & paramIndex = edgeJson["paramIndex"].as_integer();

                const auto & startNodeIterator = nodes->find(startNodeId);
                const auto & endNodeIterator = nodes->find(endNodeId);

                if (startNodeIterator == nodes->end())
                    throw NodesFromJSONBuilderException("Node '" + startNodeId + "' doesn't exist");
                if (endNodeIterator == nodes->end())
                    throw NodesFromJSONBuilderException("Node '" + endNodeId + "' doesn't exist");

                startNodeIterator->second->createEdge(endNodeIterator->second, paramIndex);
            }
        }
        catch (web::json::json_exception & e) {
            std::cerr << e.what() << std::endl;
            throw NodesFromJSONBuilderException("Invalid edges JSON");
        }
    }
};


#endif //ALIB_WEB_NODESFROMJSONBUILDER_HPP
