#ifndef ALIB_WEB_NODESFROMJSONBUILDER_HPP
#define ALIB_WEB_NODESFROMJSONBUILDER_HPP

#include <string>
#include <map>
#include <memory>
#include <utility>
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
    explicit NodesFromJSONBuilderException(const std::string & msg);
};

/**
 * Builder class which converts evaluation request JSON to a node graph
 */
class NodesFromJSONBuilder : public INodesFromJSONBuilder {
public:
    NodesFromJSONBuilder() : nodes(std::make_shared<std::map<std::string, std::shared_ptr<AbstractNode>>>()) {}

    /**
     * Converts the whole request JSON to a node graph
     * @param root root object of the request JSON
     * @return reference to this
     */
    NodesFromJSONBuilder & withRoot(const Json::Value & root) override;

    NodesFromJSONBuilder & withInts(const Json::Value & intNodesJson) override;

    NodesFromJSONBuilder & withDoubles(const Json::Value & doubleNodesJson) override;

    NodesFromJSONBuilder & withBools(const Json::Value & boolNodesJson) override;

    NodesFromJSONBuilder & withStrings(const Json::Value & stringNodesJson) override;

    NodesFromJSONBuilder & withAlgorithmNodes(const Json::Value & algorithmNodesJson) override;

    NodesFromJSONBuilder & withOutputs(const Json::Value & outputsJson) override;

    NodesFromJSONBuilder & withEdges(const Json::Value & edgesJson) override;

    /**
     * Retrieves the built graph
     * @return Map of all built nodes
     */
    std::shared_ptr<std::map<std::string, std::shared_ptr<AbstractNode>>> get() override;

private:
    std::shared_ptr<std::map<std::string, std::shared_ptr<AbstractNode>>> nodes;

    template <class NodeType>
    void createNodes(const Json::Value & nodesJson);

    template <class OutputNodeType>
    void createOutputNodes(const Json::Value & nodesJson);

    void linkNodes(const Json::Value & edgesJson);
};


#endif //ALIB_WEB_NODESFROMJSONBUILDER_HPP
