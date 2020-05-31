#include "graph/nodes/AbstractNode.hpp"
#include "graph/Edge.hpp"

AbstractNode::AbstractNode(const std::string & id, const ext::vector<std::string> & templateParams)
    : id(id)
    , inDegree(0)
    , templateParams(templateParams) {

}

AbstractNode::AbstractNode(const std::string & id, const Json::Value & json)
    : AbstractNode(id, ext::vector<std::string>()) {
    const Json::Value & templateParamsJSON = json["templateParams"];

    if (!templateParamsJSON.isArray() && !templateParamsJSON.isNull())
        throw std::invalid_argument("templateParams in JSON are not of JSON type array or null");

    for (const Json::Value & templateParam : templateParamsJSON) {
        if (!templateParam.isString())
            throw std::invalid_argument("templateParam is not of type string");

        this->templateParams.push_back(templateParam.asString());
    }
}

bool AbstractNode::removeEdge(const Edge & edge) {
    return edges.erase(edge);
}

const std::string & AbstractNode::getId() const {
    return id;
}

int AbstractNode::getInDegree() const {
    return inDegree;
}

const std::set<Edge> & AbstractNode::getEdges() const {
    return edges;
}

const std::map<int, std::shared_ptr<abstraction::Value>> & AbstractNode::getParams() const {
    return params;
}

std::string & AbstractNode::getResult() {
    throw NotImplementedException("Method is not implemented");
}

void AbstractNode::createEdge(const std::shared_ptr<AbstractNode> & to, int paramIndex) {
    edges.insert(Edge(to, paramIndex));
    ++(to->inDegree);
}

void AbstractNode::passResultToChilds(const std::shared_ptr<abstraction::Value> & result) {
    for (const auto & edge : edges)
        edge.getNode()->setParam(result, edge.getParamIndex());
}

ext::vector<std::shared_ptr<abstraction::Value>> AbstractNode::getParamsVec() {
    ext::vector<std::shared_ptr<abstraction::Value>> paramsVec;
    paramsVec.reserve(params.size());

    int prevParamIndex = -1;
    for (const auto & param : params) {
        if (prevParamIndex != param.first - 1)
            throw NodeException(std::string("Algorithm node ") + id + " is missing parameter");

        prevParamIndex = param.first;
        paramsVec.push_back(param.second);
    }

    return paramsVec;
}