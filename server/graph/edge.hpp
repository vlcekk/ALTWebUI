#ifndef ALIB_WEB_EDGE_HPP
#define ALIB_WEB_EDGE_HPP

class Node;

#include <utility>
#include <memory>
#include <abstraction/Value.hpp>
#include "node.hpp"


class Edge : public std::__enable_shared_from_this<Edge> {
public:
    explicit Edge(std::shared_ptr<Node> source, std::shared_ptr<Node> drain, int paramIndex) : source(std::move(source)), drain(std::move(drain)), paramIndex(paramIndex) {}

    std::shared_ptr<Node> getSource() const;

    std::shared_ptr<Node> getDrain() const;

    int getParamIndex() const;

private:
    std::shared_ptr<Node> source, drain;
    const int paramIndex;
};


#endif //ALIB_WEB_EDGE_HPP
