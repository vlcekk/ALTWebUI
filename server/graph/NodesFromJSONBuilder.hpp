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
#include <json/json.h>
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
    virtual INodesFromJSONBuilder & withAutomatons(const Json::Value & automatonsJson) = 0;

    virtual INodesFromJSONBuilder & withStrings(const Json::Value & stringNodesJson) = 0;

    virtual INodesFromJSONBuilder & withAlgorithmNodes(const Json::Value & algorithmNodesJson) = 0;

    virtual INodesFromJSONBuilder & withOutputs(const Json::Value & outputsJson) = 0;

    virtual INodesFromJSONBuilder & withAutomatonOutputs(const Json::Value & outputsJson) = 0;

    virtual INodesFromJSONBuilder & withDotOutputs(const Json::Value & outputsJson) = 0;

    virtual INodesFromJSONBuilder & withEdges(const Json::Value & edgesJson) = 0;

    virtual std::shared_ptr<std::map<std::string, std::shared_ptr<AbstractNode>>> get() = 0;
};

class NodesFromJSONBuilder : public INodesFromJSONBuilder {
public:
    NodesFromJSONBuilder() : nodes(std::make_shared<std::map<std::string, std::shared_ptr<AbstractNode>>>()) {}

    static std::shared_ptr<std::map<std::string, std::shared_ptr<AbstractNode>>> NodesFromBody(const Json::Value body) {
        auto & automatonInputs = body["automatonInputs"];
        auto & stringInputs = body["stringInputs"];
        auto & algorithmNodes = body["algorithmNodes"];
        auto & outputs = body["outputs"];
        auto & automatonOutputs = body["automatonOutputs"];
        auto & dotOutputs = body["dotOutputs"];
        auto & edges = body["edges"];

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

    INodesFromJSONBuilder & withAutomatons(const Json::Value & automatonsJson) override {
        createNodes<AutomatonNode>(automatonsJson);
        return *this;
    }

    INodesFromJSONBuilder & withStrings(const Json::Value & stringNodesJson) override {
        createNodes<StringNode>(stringNodesJson);
        return *this;
    }

    INodesFromJSONBuilder & withAlgorithmNodes(const Json::Value & algorithmNodesJson) override {
        createNodes<AlgorithmNode>(algorithmNodesJson);
        return *this;
    }

    INodesFromJSONBuilder & withOutputs(const Json::Value & outputsJson) override {
        createNodes<OutputNode>(outputsJson);
        return *this;
    }

    INodesFromJSONBuilder & withAutomatonOutputs(const Json::Value & automatonOutputsJson) override {
        createNodes<AutomatonOutputNode>(automatonOutputsJson);
        return *this;
    }

    INodesFromJSONBuilder & withDotOutputs(const Json::Value & dotOutputsJson) override {
        createNodes<DotOutputNode>(dotOutputsJson);
        return *this;
    }

    INodesFromJSONBuilder & withEdges(const Json::Value & edgesJson) override {
        linkNodes(edgesJson);
        return *this;
    }

    [[nodiscard]] std::shared_ptr<std::map<std::string, std::shared_ptr<AbstractNode>>> get() override {
        return nodes;
    }

private:
    std::shared_ptr<std::map<std::string, std::shared_ptr<AbstractNode>>> nodes;

    template <class NodeType>
    void createNodes(const Json::Value & nodesJson) {

        try {
            for (const auto & nodeId : nodesJson.getMemberNames()) {
                const auto & nodeObject = nodesJson[nodeId];

                if (!nodeObject.isObject()) throw NodesFromJSONBuilderException("Node " + nodeId + " is not a JSON object");

                (*nodes)[nodeId] = std::make_shared<NodeType>(nodeId, nodeObject);
            }
        }
        catch (web::json::json_exception & e) {
            std::cerr << e.what() << std::endl;
            throw NodesFromJSONBuilderException("Invalid nodes JSON");
        }
    }

    void linkNodes(const Json::Value & edgesJson) {
        if (!edgesJson.isArray()) throw NodesFromJSONBuilderException("Edges must be of JSON type array");
        try {
            for (auto & edgeJson : edgesJson) {
                const auto & startNodeId = edgeJson["from"].asString();
                const auto & endNodeId = edgeJson["to"].asString();
                const auto & paramIndex = edgeJson["paramIndex"].asInt();

                const auto & startNodeIterator = nodes->find(startNodeId);
                const auto & endNodeIterator = nodes->find(endNodeId);

                if (startNodeIterator == nodes->end())
                    throw NodesFromJSONBuilderException("Node '" + startNodeId + "' doesn't exist");
                if (endNodeIterator == nodes->end())
                    throw NodesFromJSONBuilderException("Node '" + endNodeId + "' doesn't exist");

                startNodeIterator->second->createEdge(endNodeIterator->second, paramIndex);
            }
        }

        catch (const Json::Exception::exception & e) {
            std::cerr << e.what() << std::endl;
            throw NodesFromJSONBuilderException("Invalid edges JSON");
        }
    }
};


#endif //ALIB_WEB_NODESFROMJSONBUILDER_HPP
