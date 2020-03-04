#ifndef ALIB_WEB_NODE_HPP
#define ALIB_WEB_NODE_HPP

class Edge;

#include <string>
#include <utility>
#include <alib/vector>
#include <abstraction/Value.hpp>
#include <common/EvalHelper.h>
#include "edge.hpp"


class Node : public std::__enable_shared_from_this<Node> {
public:
    Node(std::string id, std::string algorithmName) : id(std::move(id)), algorithmName(std::move(algorithmName)),
                                                      params() {}
    void addEdgeOut(const std::shared_ptr<Edge> & edge);

    bool removeEdgeIn(const std::shared_ptr<Edge> & edge);

    bool removeEdgeOut(const std::shared_ptr<Edge> & edge);

    void setParam(const std::shared_ptr<abstraction::Value> & value, int index);

    void evaluate(abstraction::TemporariesHolder & environment);

private:
    const std::string id, algorithmName;
    std::set<std::shared_ptr<Edge>> edgesIn, edgesOut;
    ext::vector<std::shared_ptr<abstraction::Value>> params;
    std::shared_ptr<abstraction::Value> result;
};


#endif //ALIB_WEB_NODE_HPP
