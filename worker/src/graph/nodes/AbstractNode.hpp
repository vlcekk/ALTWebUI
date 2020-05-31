#ifndef ALIB_WEB_ABSTRACTNODE_HPP
#define ALIB_WEB_ABSTRACTNODE_HPP

#include <memory>
#include <stdexcept>
#include <string>
#include <json/value.h>
#include <alib/vector>
#include <abstraction/TemporariesHolder.h>
#include "graph/Edge.hpp"
#include "util/exception.hpp"

class NodeException : public std::logic_error {
public:
    explicit NodeException(const std::string & msg) : std::logic_error(msg) {}
};

class AbstractNode {
public:
    AbstractNode(const std::string & id, const ext::vector<std::string> & templateParams);
    AbstractNode(const std::string & id, const Json::Value & json);

    virtual ~AbstractNode() = default;

    void createEdge(const std::shared_ptr<AbstractNode> & to, int paramIndex);

    bool removeEdge(const Edge & edge);

    const std::string & getId() const;
    int getInDegree() const;
    const std::set<Edge> & getEdges() const;

    const std::map<int, std::shared_ptr<abstraction::Value>> & getParams() const;

    virtual void evaluate(abstraction::TemporariesHolder & environment) = 0;

    virtual std::string & getResult();

    virtual bool isOutput() const = 0;
    virtual bool isInput() const = 0;

protected:
    const std::string id;
    int inDegree;
    std::set<Edge> edges;
    std::map<int, std::shared_ptr<abstraction::Value>> params;
    ext::vector<std::string> templateParams;

    void setParam(const std::shared_ptr<abstraction::Value> & value, unsigned int index) {
        params[index] = value;
    }

    ext::vector<std::shared_ptr<abstraction::Value>> getParamsVec();

    void passResultToChilds(const std::shared_ptr<abstraction::Value> & result);
};


#endif //ALIB_WEB_ABSTRACTNODE_HPP
