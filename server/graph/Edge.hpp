#ifndef ALIB_WEB_EDGE_HPP
#define ALIB_WEB_EDGE_HPP

class AbstractNode;

#include <utility>
#include <memory>
#include <abstraction/Value.hpp>
#include "AbstractNode.hpp"


class Edge {
public:
    explicit Edge(std::shared_ptr<AbstractNode> node, int paramIndex) : node(std::move(node)), paramIndex(paramIndex) {}

    std::shared_ptr<AbstractNode> getNode() const;

    int getParamIndex() const;

    bool operator < (const Edge & other) const;

private:
    std::shared_ptr<AbstractNode> node;
    const int paramIndex;
};


#endif //ALIB_WEB_EDGE_HPP
