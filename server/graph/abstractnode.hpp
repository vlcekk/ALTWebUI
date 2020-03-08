#ifndef ALIB_WEB_ABSTRACTNODE_HPP
#define ALIB_WEB_ABSTRACTNODE_HPP

class Edge;

#include <string>
#include <utility>
#include <alib/vector>
#include <abstraction/Value.hpp>
#include <common/EvalHelper.h>
#include "edge.hpp"


class AbstractNode {
public:
    explicit AbstractNode(int degree) : degree(degree), params(degree) {}

    void createEdge(const std::shared_ptr<AbstractNode> & to, int paramIndex);

    virtual void evaluate(abstraction::TemporariesHolder & environment) {

    }

    virtual bool isOutput() const = 0;

protected:
    int degree;
    ext::vector<Edge> edges;
    ext::vector<std::shared_ptr<abstraction::Value>> params;

    void setParam(const std::shared_ptr<abstraction::Value> & value, int index) {
        params.insert(params.begin() + index, value);
    }

    void passResultToChilds(const std::shared_ptr<abstraction::Value> & result);
};


#endif //ALIB_WEB_ABSTRACTNODE_HPP
