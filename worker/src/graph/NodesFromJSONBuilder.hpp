#ifndef ALIB_WEB_NODESFROMJSONBUILDER_HPP
#define ALIB_WEB_NODESFROMJSONBUILDER_HPP

#include <string>
#include <map>
#include <utility>
#include <memory>
#include <stdexcept>
#include <json/json.h>
#include "graph/nodes/AbstractNode.hpp"
#include "graph/nodes/AlgorithmNode.hpp"
#include "graph/nodes/StringNode.hpp"
#include "graph/nodes/OutputNode.hpp"
#include "graph/nodes/IntNode.hpp"
#include "graph/nodes/BoolNode.hpp"
#include "graph/nodes/DoubleNode.hpp"
#include "graph/INodesFromJSONBuilder.hpp"


class NodesFromJSONBuilderException : public std::logic_error {
public:
    explicit NodesFromJSONBuilderException(const std::string & msg) : std::logic_error(msg) {}
};


class NodesFromJSONBuilder : public INodesFromJSONBuilder {
public:
    NodesFromJSONBuilder() : nodes(std::make_shared<std::map<std::string, std::shared_ptr<AbstractNode>>>()) {}

    NodesFromJSONBuilder & withRoot(const Json::Value & root) override {
        const auto & inputs = root["inputs"];
        const auto & algorithms = root["algorithms"];
        const auto & outputs = root["outputs"];
        const auto & strings = inputs["strings"];
        const auto & ints = inputs["ints"];
        const auto & doubles = inputs["doubles"];
        const auto & bools = inputs["bools"];
        const auto & edges = root["pipes"];

        if (inputs.isNull()) throw NodesFromJSONBuilderException("Missing inputs");
        if (outputs.isNull()) throw NodesFromJSONBuilderException("Missing outputs");

        if (!algorithms.isNull()) withAlgorithmNodes(algorithms);
        if (!strings.isNull()) withStrings(strings);
        if (!ints.isNull()) withInts(ints);
        if (!doubles.isNull()) withDoubles(doubles);
        if (!bools.isNull()) withBools(bools);
        if (!outputs.isNull()) withOutputs(outputs);
        if (!edges.isNull()) withEdges(edges);

        return *this;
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

    NodesFromJSONBuilder & withEdges(const Json::Value & edgesJson) override {
        linkNodes(edgesJson);
        return *this;
    }

    std::shared_ptr<std::map<std::string, std::shared_ptr<AbstractNode>>> get() override {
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

    template <class OutputNodeType>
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
        if (!edgesJson.isArray()) throw NodesFromJSONBuilderException("Pipes must be of JSON array type");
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
            throw NodesFromJSONBuilderException("Invalid pipes JSON");
        }
    }
};


#endif //ALIB_WEB_NODESFROMJSONBUILDER_HPP
