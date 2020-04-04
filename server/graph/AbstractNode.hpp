#ifndef ALIB_WEB_ABSTRACTNODE_HPP
#define ALIB_WEB_ABSTRACTNODE_HPP

class Edge;

#include <string>
#include <utility>
#include <stdexcept>
#include <alib/vector>
#include <abstraction/Value.hpp>
#include <abstraction/TemporariesHolder.h>
#include <json/json.h>
#include "Edge.hpp"
#include "../exception.hpp"


class AbstractNode {
public:
    AbstractNode(const std::string & id, int degree, const ext::vector<std::string> & templateParams = {})
        : id(id), degree(degree), templateParams(templateParams) {}

    AbstractNode(const std::string & id, const Json::Value & json) : AbstractNode(id, json["degree"].asInt()) {
        const Json::Value & templateParamsJSON = json["templateParams"];

        if (!templateParamsJSON.isArray() || !templateParamsJSON.isNull())
            throw std::invalid_argument("templateParams in JSON are not of JSON type array or null");

        for (const Json::Value & templateParam : templateParamsJSON) {
            if (!templateParam.isString())
                throw std::invalid_argument("templateParam is not of type string");

            this->templateParams.push_back(templateParam.asString());
        }
    }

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
    ext::vector<std::string> templateParams;

    void setParam(const std::shared_ptr<abstraction::Value> & value, int index) {
        params.insert(params.begin() + index, value);
    }

    void passResultToChilds(const std::shared_ptr<abstraction::Value> & result);
};


#endif //ALIB_WEB_ABSTRACTNODE_HPP
