#ifndef ALIB_WEB_WORKER_FILTERINVALIDNODES_HPP
#define ALIB_WEB_WORKER_FILTERINVALIDNODES_HPP

#include <map>
#include <forward_list>
#include <string>
#include <memory>
#include <utility>
#include <stdexcept>
#include "AbstractNode.hpp"

class TopSortException : public std::logic_error {
public:
    explicit TopSortException(const std::string & msg) : std::logic_error(msg) {}
};

/**
 * Traverses depth-first through all children nodes deleting children without a path to output node
 * @param node Current node
 * @param visitedEdges Edges visited in current traversal
 * @param validNodes Set of all nodes which are in a path between input node and output node, used for memoization
 * @param topSort Topological sort of all nodes
 * @return True if the node has path to output node, false if not
 */
bool traverseNodes(
        std::shared_ptr<AbstractNode> & node,
        std::set<Edge> & visitedEdges,
        std::set<std::shared_ptr<AbstractNode>> & validNodes,
        std::forward_list<std::shared_ptr<AbstractNode>> & topSort) {
    // already has been visited and is valid
    if (validNodes.find(node) != validNodes.end()) return true;

    // output can't have any child nodes
    bool res = node->isOutput();

    // list of edges to remove is needed because you can't delete edge during iteration of edges
    std::forward_list<Edge> edgesToRemove;

    for (const auto & edge : node->getEdges()) {
        auto child = edge.getNode();
        // has been visited in current traversal, this means a cycle exists
        if (visitedEdges.find(edge) != visitedEdges.end()) throw TopSortException("Cycle detected");

        visitedEdges.insert(edge);
        if (traverseNodes(child, visitedEdges, validNodes, topSort)) {
            // this node is valid
            res = true;
            continue;
        }

        edgesToRemove.push_front(edge);
    }

    // remove all edges to invalid nodes
    for (auto & edge : edgesToRemove)
        node->removeEdge(edge);

    if (res) {
        validNodes.insert(node);
        topSort.push_front(node);
    }

    return res;
}

/**
 * Deletes all nodes that don't have a path to output node
 * @param nodes Map of nodes to filter
 * @return Map of filtered nodes
 */
std::shared_ptr<std::forward_list<std::shared_ptr<AbstractNode>>> topSort(std::map<std::string, std::shared_ptr<AbstractNode>> & nodes) {
    auto validNodes = std::set<std::shared_ptr<AbstractNode>>();
    auto topSort = std::make_shared<std::forward_list<std::shared_ptr<AbstractNode>>>();

    for (const auto & nodeIt : nodes) {
        auto node = nodeIt.second;
        if (!node->isInput()) continue;

        std::set<Edge> visitedEdges;
        traverseNodes(node, visitedEdges, validNodes, *topSort);
    }

    return topSort;
}

#endif //ALIB_WEB_WORKER_FILTERINVALIDNODES_HPP
