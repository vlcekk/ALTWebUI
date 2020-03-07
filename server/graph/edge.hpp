#ifndef ALIB_WEB_EDGE_HPP
#define ALIB_WEB_EDGE_HPP

class Node;

#include <utility>
#include <memory>
#include <abstraction/Value.hpp>
#include "node.hpp"


class Edge : public std::__enable_shared_from_this<Edge> {
public:
    explicit Edge(std::shared_ptr<Node> node, int paramIndex) : drain(std::move(node)), paramIndex(paramIndex) {}

    std::shared_ptr<Node> getNode() const;

    int getParamIndex() const;

private:
    std::shared_ptr<Node> drain;
    const int paramIndex;
};


#endif //ALIB_WEB_EDGE_HPP
