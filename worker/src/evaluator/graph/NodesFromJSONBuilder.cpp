#include <nlohmann/json.hpp>
#include "NodesFromJSONBuilder.hpp"
#include "graph/nodes/AlgorithmNode.hpp"
#include "graph/nodes/BoolNode.hpp"
#include "graph/nodes/DoubleNode.hpp"
#include "graph/nodes/IntNode.hpp"
#include "graph/nodes/OutputNode.hpp"
#include "graph/nodes/StringNode.hpp"

using json = nlohmann::json;

NodesFromJSONBuilder& NodesFromJSONBuilder::withRoot(const json& root)
{
    const auto& inputs = root["inputs"];
    const auto& algorithms = root["algorithms"];
    const auto& outputs = root["outputs"];
    const auto& strings = inputs["strings"];
    const auto& ints = inputs["ints"];
    const auto& doubles = inputs["doubles"];
    const auto& bools = inputs["bools"];
    const auto& edges = root["pipes"];

    if (inputs.is_null())
        throw NodesFromJSONBuilderException("Missing inputs");
    if (outputs.is_null())
        throw NodesFromJSONBuilderException("Missing outputs");

    if (!algorithms.is_null())
        withAlgorithmNodes(algorithms);
    if (!strings.is_null())
        withStrings(strings);
    if (!ints.is_null())
        withInts(ints);
    if (!doubles.is_null())
        withDoubles(doubles);
    if (!bools.is_null())
        withBools(bools);
    if (!outputs.is_null())
        withOutputs(outputs);
    if (!edges.is_null())
        withEdges(edges);

    return *this;
}

NodesFromJSONBuilder& NodesFromJSONBuilder::withInts(const json& intNodesJson)
{
    createNodes<IntNode>(intNodesJson);
    return *this;
}

NodesFromJSONBuilder& NodesFromJSONBuilder::withDoubles(const json& doubleNodesJson)
{
    createNodes<DoubleNode>(doubleNodesJson);
    return *this;
}

NodesFromJSONBuilder& NodesFromJSONBuilder::withBools(const json& boolNodesJson)
{
    createNodes<BoolNode>(boolNodesJson);
    return *this;
}

NodesFromJSONBuilder& NodesFromJSONBuilder::withStrings(const json& stringNodesJson)
{
    createNodes<StringNode>(stringNodesJson);
    return *this;
}

NodesFromJSONBuilder& NodesFromJSONBuilder::withAlgorithmNodes(const json& algorithmNodesJson)
{
    createNodes<AlgorithmNode>(algorithmNodesJson);
    return *this;
}

NodesFromJSONBuilder& NodesFromJSONBuilder::withOutputs(const json& outputsJson)
{
    createOutputNodes<OutputNode>(outputsJson);
    return *this;
}

NodesFromJSONBuilder& NodesFromJSONBuilder::withEdges(const json& edgesJson)
{
    linkNodes(edgesJson);
    return *this;
}

std::shared_ptr<std::map<std::string, std::shared_ptr<AbstractNode>>> NodesFromJSONBuilder::get()
{
    return nodes;
}

template <class NodeType>
void NodesFromJSONBuilder::createNodes(const json& nodesJson)
{
    for (const auto& [key, val] : nodesJson.items()) {
        if (!val.is_object())
            throw NodesFromJSONBuilderException("Node " + key + " is not a JSON object");

        (*nodes)[key] = std::make_shared<NodeType>(key, val);
    }
}

template <class OutputNodeType>
void NodesFromJSONBuilder::createOutputNodes(const json& nodesJson)
{
    if (!nodesJson.is_array())
        throw NodesFromJSONBuilderException("Invalid output nodes JSON");

    for (const auto& [idx, val] : nodesJson.items()) {
        if (!val.is_string())
            throw NodesFromJSONBuilderException("Output node ID must be a string");

        const std::string& nodeId = val;
        (*nodes)[nodeId] = std::make_shared<OutputNodeType>(nodeId);
    }
}

void NodesFromJSONBuilder::linkNodes(const json& edgesJson)
{
    if (!edgesJson.is_array())
        throw NodesFromJSONBuilderException("Pipes must be of JSON array type");

    for (auto& edgeJson : edgesJson) {
        const std::string& startNodeId = edgeJson["from"];
        const std::string& endNodeId = edgeJson["to"];
        const int& paramIndex = edgeJson["paramIndex"];

        const auto& startNodeIterator = nodes->find(startNodeId);
        const auto& endNodeIterator = nodes->find(endNodeId);

        if (startNodeIterator == nodes->end())
            throw NodesFromJSONBuilderException("Node '" + std::string(startNodeId) + "' doesn't exist");
        if (endNodeIterator == nodes->end())
            throw NodesFromJSONBuilderException("Node '" + std::string(endNodeId) + "' doesn't exist");

        startNodeIterator->second->createEdge(endNodeIterator->second, paramIndex);
    }
}

NodesFromJSONBuilderException::NodesFromJSONBuilderException(const std::string& msg)
    : std::logic_error(msg)
{
}
