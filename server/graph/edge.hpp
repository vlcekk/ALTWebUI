#ifndef ALIB_WEB_EDGE_HPP
#define ALIB_WEB_EDGE_HPP

class AbstractNode;

#include <utility>
#include <memory>
#include <abstraction/Value.hpp>
#include "abstractnode.hpp"


class Edge : public std::enable_shared_from_this<Edge> {
public:
    explicit Edge(std::shared_ptr<AbstractNode> node, int paramIndex) : drain(std::move(node)), paramIndex(paramIndex) {}

    std::shared_ptr<AbstractNode> getNode() const;

    int getParamIndex() const;

private:
    std::shared_ptr<AbstractNode> drain;
    const int paramIndex;
};


#endif //ALIB_WEB_EDGE_HPP
