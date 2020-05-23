#ifndef ALIB_WEB_WORKER_FILTERINVALIDNODES_HPP
#define ALIB_WEB_WORKER_FILTERINVALIDNODES_HPP

#include <map>
#include <list>
#include <string>
#include <memory>
#include <utility>
#include <stdexcept>
#include "AbstractNode.hpp"

/**
 * Traverses depth-first through all children nodes deleting children without a path to output node
 * @param node Current node
 * @param visited Nodes visited in current traversal
 * @param valid Map of all valid nodes, used for memoization
 * @return True if the node has path to output node, false if not
 */
bool removeInvalidNodes(
        std::shared_ptr<AbstractNode> & node,
        std::set<Edge> & visited,
        std::map<std::string, std::shared_ptr<AbstractNode>> & valid) {

    if (valid.find(node->getId()) != valid.end()) return true;

    bool res = node->isOutput();

    std::list<Edge> edgesToRemove;

    for (const auto & edge : node->getEdges()) {
        auto child = edge.getNode();
        if (visited.find(edge) != visited.end()) throw std::logic_error("Cycle detected");

        visited.insert(edge);

        if (removeInvalidNodes(child, visited, valid)) {
            res = true;
            continue;
        }

        edgesToRemove.push_back(edge);
    }

    for (auto & edge : edgesToRemove)
        node->removeEdge(edge);

    if (res) valid[node->getId()] = node;
    return res;
}

/**
 * Deletes all nodes that don't have a path to output node
 * @param nodes Map of nodes to filter
 * @return Map of filtered nodes
 */
std::shared_ptr<std::map<std::string, std::shared_ptr<AbstractNode>>> filterInvalidNodes(std::map<std::string, std::shared_ptr<AbstractNode>> & nodes) {
    auto validNodes = std::make_shared<std::map<std::string, std::shared_ptr<AbstractNode>>>();

    for (const auto & nodeIt : nodes) {
        auto node = nodeIt.second;
        if (!node->isInput()) continue;

        std::set<Edge> visited;
        removeInvalidNodes(node, visited, *validNodes);
    }

    return validNodes;
}

#endif //ALIB_WEB_WORKER_FILTERINVALIDNODES_HPP
