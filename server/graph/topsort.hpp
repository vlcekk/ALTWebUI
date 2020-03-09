#ifndef ALIB_WEB_TOPSORT_HPP
#define ALIB_WEB_TOPSORT_HPP

#include <map>
#include <string>
#include <stack>
#include <queue>
#include <stdexcept>
#include "abstractnode.hpp"
#include "edge.hpp"


class TopSortException : public std::logic_error {
public:
    explicit TopSortException(const std::string & msg) : std::logic_error(msg) {}
};

std::shared_ptr<std::queue<std::shared_ptr<AbstractNode>>> topSort(std::map<std::string, std::shared_ptr<AbstractNode>> & nodeMap) {
    auto sortedNodes = std::make_shared<std::queue<std::shared_ptr<AbstractNode>>>();
    auto nodeStack = std::make_unique<std::stack<std::shared_ptr<AbstractNode>>>();

    for (const auto & nodeEntry : nodeMap) {
        const auto & node = nodeEntry.second;
        if (node->getDegree() == 0) nodeStack->push(node);
    }

    for (auto & node = nodeStack->top(); !nodeStack->empty(); nodeStack->pop(), node = nodeStack->top()) {
        sortedNodes->push(node);
        nodeMap.erase(node->getId());

        for (const Edge & edge : node->getEdges())
            if (edge.getNode()->decrementDegree() == 0) nodeStack->push(edge.getNode());

    }

    if (!nodeMap.empty()) throw TopSortException("Nodes are invalid");

    return sortedNodes;
}

#endif //ALIB_WEB_TOPSORT_HPP
