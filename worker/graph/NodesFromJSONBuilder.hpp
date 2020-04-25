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
#include "IntNode.hpp"
#include "BoolNode.hpp"
#include "DoubleNode.hpp"


class NodesFromJSONBuilderException : public std::logic_error {
public:
    explicit NodesFromJSONBuilderException(const std::string & msg) : std::logic_error(msg) {}
};

class INodesFromJSONBuilder {
public:
    virtual INodesFromJSONBuilder & withAutomatons(const Json::Value & automatonsJson) = 0;

    virtual INodesFromJSONBuilder & withStrings(const Json::Value & stringNodesJson) = 0;

    virtual INodesFromJSONBuilder & withInts(const Json::Value & intNodesJson) = 0;

    virtual INodesFromJSONBuilder & withDoubles(const Json::Value & doubleNodesJson) = 0;

    virtual INodesFromJSONBuilder & withBools(const Json::Value & boolNodesJson) = 0;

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

    static std::shared_ptr<std::map<std::string, std::shared_ptr<AbstractNode>>> NodesFromBody(const Json::Value & root) {
        NodesFromJSONBuilder builder;

        const auto & inputs = root["inputs"];
        const auto & algorithms = root["algorithms"];
        const auto & outputs = root["outputs"];
        const auto & automatons = inputs["automatons"];
        const auto & strings = inputs["strings"];
        const auto & ints = inputs["ints"];
        const auto & doubles = inputs["doubles"];
        const auto & bools = inputs["bools"];
        const auto & automatonOutputs = outputs["automatonOutputs"];
        const auto & outputNodes = outputs["outputs"];
        const auto & dotOutputs= outputs["dotOutputs"];
        const auto & edges = root["edges"];

        if (inputs.isNull()) throw NodesFromJSONBuilderException("Missing inputs");
        if (outputs.isNull()) throw NodesFromJSONBuilderException("Missing outputs");

        if (!algorithms.isNull()) builder.withAlgorithmNodes(algorithms);
        if (!automatons.isNull()) builder.withAutomatons(automatons);
        if (!strings.isNull()) builder.withStrings(strings);
        if (!ints.isNull()) builder.withInts(ints);
        if (!doubles.isNull()) builder.withDoubles(doubles);
        if (!bools.isNull()) builder.withBools(bools);
        if (!automatons.isNull()) builder.withAutomatonOutputs(automatonOutputs);
        if (!dotOutputs.isNull()) builder.withDotOutputs(dotOutputs);
        if (!outputNodes.isNull()) builder.withOutputs(outputNodes);
        if (!edges.isNull()) builder.withEdges(edges);

        return builder.get();
    }

    NodesFromJSONBuilder & withInts(const Json::Value & intNodesJson) override {
        createNodes<IntNode>(intNodesJson);
        return *this;
    }

    NodesFromJSONBuilder & withDoubles(const Json::Value & doubleNodesJson) override {
        createNodes<DoubleNode>(doubleNodesJson);
        return *this;
    }

    NodesFromJSONBuilder & withBools(const Json::Value & boolNodesJson) override {
        createNodes<BoolNode>(boolNodesJson);
        return *this;
    }

    NodesFromJSONBuilder & withAutomatons(const Json::Value & automatonsJson) override {
        createNodes<AutomatonNode>(automatonsJson);
        return *this;
    }

    NodesFromJSONBuilder & withStrings(const Json::Value & stringNodesJson) override {
        createNodes<StringNode>(stringNodesJson);
        return *this;
    }

    NodesFromJSONBuilder & withAlgorithmNodes(const Json::Value & algorithmNodesJson) override {
        createNodes<AlgorithmNode>(algorithmNodesJson);
        return *this;
    }

    NodesFromJSONBuilder & withOutputs(const Json::Value & outputsJson) override {
        createOutputNodes<OutputNode>(outputsJson);
        return *this;
    }

    NodesFromJSONBuilder & withAutomatonOutputs(const Json::Value & automatonOutputsJson) override {
        createOutputNodes<AutomatonOutputNode>(automatonOutputsJson);
        return *this;
    }

    NodesFromJSONBuilder & withDotOutputs(const Json::Value & dotOutputsJson) override {
        createOutputNodes<DotOutputNode>(dotOutputsJson);
        return *this;
    }

    NodesFromJSONBuilder & withEdges(const Json::Value & edgesJson) override {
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
        catch (Json::Exception::exception & e) {
            std::cerr << e.what() << std::endl;
            throw NodesFromJSONBuilderException("Invalid nodes JSON");
        }
    }

    template <typename OutputNodeType>
    void createOutputNodes(const Json::Value & nodesJson) {
        if (!nodesJson.isArray()) throw NodesFromJSONBuilderException("Invalid output nodes JSON");

        try {
            for (const auto & jsonValue : nodesJson) {
                if (!jsonValue.isString()) throw NodesFromJSONBuilderException("Output node ID must be a string");
                const auto & nodeId = jsonValue.asString();

                (*nodes)[nodeId] = std::make_shared<OutputNodeType>(nodeId);
            }
        }
        catch (Json::Exception::exception & e) {
            std::cerr << e.what() << std::endl;
            throw NodesFromJSONBuilderException("Invalid output nodes JSON");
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
