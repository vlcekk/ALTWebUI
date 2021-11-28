#pragma once
#include <map>
#include <memory>
#include <nlohmann/json_fwd.hpp>
#include <stdexcept>
#include <string>
#include <utility>
#include "graph/INodesFromJSONBuilder.hpp"

using json = nlohmann::json;

class NodesFromJSONBuilderException : public std::logic_error {
public:
    explicit NodesFromJSONBuilderException(const std::string& msg);
};

/**
 * Builder class which converts evaluation request JSON to a node graph
 */
class NodesFromJSONBuilder : public INodesFromJSONBuilder {
public:
    NodesFromJSONBuilder()
        : nodes(std::make_shared<std::map<std::string, std::shared_ptr<AbstractNode>>>())
    {
    }

    /**
     * Converts the whole request JSON to a node graph
     * @param root root object of the request JSON
     * @return reference to this
     */
    NodesFromJSONBuilder& withRoot(const json& root) override;

    NodesFromJSONBuilder& withInts(const json& intNodesJson) override;

    NodesFromJSONBuilder& withDoubles(const json& doubleNodesJson) override;

    NodesFromJSONBuilder& withBools(const json& boolNodesJson) override;

    NodesFromJSONBuilder& withStrings(const json& stringNodesJson) override;

    NodesFromJSONBuilder& withAlgorithmNodes(const json& algorithmNodesJson) override;

    NodesFromJSONBuilder& withOutputs(const json& outputsJson) override;

    NodesFromJSONBuilder& withEdges(const json& edgesJson) override;

    /**
     * Retrieves the built graph
     * @return Map of all built nodes
     */
    std::shared_ptr<std::map<std::string, std::shared_ptr<AbstractNode>>> get() override;

private:
    std::shared_ptr<std::map<std::string, std::shared_ptr<AbstractNode>>> nodes;

    template <class NodeType>
    void createNodes(const json& nodesJson);

    template <class OutputNodeType>
    void createOutputNodes(const json& nodesJson);

    void linkNodes(const json& edgesJson);
};
