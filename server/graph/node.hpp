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
    Node(std::string algorithmName, int degree) : algorithmName(std::move(algorithmName)), degree(degree),
                                      params(degree) {}

    void addEdgeOut(const std::shared_ptr<Edge> & edge);

    void setParam(const std::shared_ptr<abstraction::Value> & value, int index);

    void setTemplateParam(const std::string & templateParam, int index);

    void evaluate(abstraction::TemporariesHolder & environment);

private:
    const std::string algorithmName;
    int degree;
    std::set<std::shared_ptr<Edge>> edgesOut;
    ext::vector<std::string> templateParams;
    ext::vector<std::shared_ptr<abstraction::Value>> params;
    std::shared_ptr<abstraction::Value> result;
};


#endif //ALIB_WEB_NODE_HPP
