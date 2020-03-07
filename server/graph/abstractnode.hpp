#ifndef ALIB_WEB_ABSTRACTNODE_HPP
#define ALIB_WEB_ABSTRACTNODE_HPP

class Edge;

#include <string>
#include <utility>
#include <alib/vector>
#include <abstraction/Value.hpp>
#include <common/EvalHelper.h>
#include "edge.hpp"


class AbstractNode : public std::enable_shared_from_this<AbstractNode> {
public:
    explicit AbstractNode(int degree) : degree(degree), templateParams(degree), params(degree) {}

    void addEdgeOut(const std::shared_ptr<Edge> & edge) {
        edges.insert(edge);
    }

    virtual void evaluate(abstraction::TemporariesHolder & environment) {

    }

    virtual bool isOutput() const = 0;

protected:
    int degree;
    std::set<std::shared_ptr<Edge>> edges;
    ext::vector<std::shared_ptr<abstraction::Value>> params;

    void setParam(const std::shared_ptr<abstraction::Value> & value, int index) {
        params.insert(params.begin() + index, value);
    }

    void passResultToChilds(const shared_ptr<abstraction::Value> & result) {
        for (const auto & edge : edges)
            edge->getNode()->setParam(result, edge->getParamIndex());
    }
};


#endif //ALIB_WEB_ABSTRACTNODE_HPP
