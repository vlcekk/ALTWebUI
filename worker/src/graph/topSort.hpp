#ifndef ALIB_WEB_WORKER_FILTERINVALIDNODES_HPP
#define ALIB_WEB_WORKER_FILTERINVALIDNODES_HPP

#include <map>
#include <forward_list>
#include <string>
#include <memory>
#include <utility>
#include <stdexcept>
#include "AbstractNode.hpp"

class TopSortException : public std::logic_error
{
public:
    explicit TopSortException(const std::string &msg) : std::logic_error(msg) {}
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
    if (validNodes.find(node) != validNodes.end())
        // already has been visited in previous traversals and is valid
        return true;
    // output can't have any child nodes
    bool res = node->isOutput();
    // list of edges to remove is needed because you can't delete edge during iteration of edges
    std::forward_list<Edge> edgesToRemove;
    for (const auto & edge : node->getEdges()) {
        auto child = edge.getNode();

        if (visitedEdges.find(edge) != visitedEdges.end())
            // has been visited in current traversal, this means a cycle exists
            throw TopSortException("Cycle detected");

        visitedEdges.insert(edge);
        if (traverseNodes(child, visitedEdges, validNodes, topSort)) {
            // this node is valid
            res = true;
            continue;
        }
        // child node is invalid, remove the edge to the child
        edgesToRemove.push_front(edge);
    }
    // remove all edges to invalid nodes
    for (auto & edge : edgesToRemove)
        node->removeEdge(edge);

    if (res) {
        // node is valid
        validNodes.insert(node);
        topSort.push_front(node);
    }

    return res;
}

/**
 * Topologically sorts nodes and also filters out nodes which are not part of a path between input and output node
 * @param nodes Map of nodes to sort
 * @return Topologically sorted nodes
 */
std::shared_ptr<std::forward_list<std::shared_ptr<AbstractNode>>> topSort(const std::map<std::string, std::shared_ptr<AbstractNode>> & nodes) {
    std::set<std::shared_ptr<AbstractNode>> validNodes;
    auto topSortedNodes = std::make_shared<std::forward_list<std::shared_ptr<AbstractNode>>>();

    for (const auto &nodeIt : nodes) {
        auto node = nodeIt.second;
        if (!node->isInput())
            continue;

        std::set<Edge> visitedEdges;
        traverseNodes(node, visitedEdges, validNodes, *topSortedNodes);
    }

    return topSortedNodes;
}

#endif //ALIB_WEB_WORKER_FILTERINVALIDNODES_HPP
