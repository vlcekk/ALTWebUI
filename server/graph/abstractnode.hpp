#ifndef ALIB_WEB_ABSTRACTNODE_HPP
#define ALIB_WEB_ABSTRACTNODE_HPP

class Edge;

#include <string>
#include <utility>
#include <alib/vector>
#include <abstraction/Value.hpp>
#include <abstraction/TemporariesHolder.h>
#include "edge.hpp"
#include "../exception.hpp"


class AbstractNode {
public:
    AbstractNode(const std::string & id, int degree) : id(id), degree(degree) {}

    virtual ~AbstractNode() = default;

    void createEdge(const std::shared_ptr<AbstractNode> & to, int paramIndex);

    const std::string & getId() const {
        return id;
    }

    int getDegree() const {
        return degree;
    }

    int decrementDegree() {
        return --degree;
    }

    const std::set<Edge> & getEdges() const {
        return edges;
    }

    const ext::vector<std::shared_ptr<abstraction::Value>> & getParams() const {
        return params;
    }

    virtual void evaluate(abstraction::TemporariesHolder & environment) = 0;

    virtual std::string & getResult() {
        throw NotImplementedException("Method is not implemented");
    }

    virtual bool isOutput() const = 0;

protected:
    const std::string id;
    int degree;
    std::set<Edge> edges;
    ext::vector<std::shared_ptr<abstraction::Value>> params;

    void setParam(const std::shared_ptr<abstraction::Value> & value, int index) {
        params.insert(params.begin() + index, value);
    }

    void passResultToChilds(const std::shared_ptr<abstraction::Value> & result);
};


#endif //ALIB_WEB_ABSTRACTNODE_HPP
