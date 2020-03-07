#include <algorithm>
#include "node.hpp"

void Node::addEdgeOut(const std::shared_ptr<Edge> & edge) {
    edgesOut.insert(edge);
}

void Node::setParam(const std::shared_ptr<abstraction::Value> & value, int index) {
    params[index] = value;
}

bool Node::removeEdgeOut(const std::shared_ptr<Edge> & edge) {
    return edgesOut.erase(edge);
}

void Node::evaluate(abstraction::TemporariesHolder & environment) {
    result = abstraction::EvalHelper::evalAlgorithm(environment, algorithmName, templateParams, params,
                                                    abstraction::AlgorithmCategories::AlgorithmCategory::NONE);
}

void Node::setTemplateParam(const std::string & templateParam, int index) {
    templateParams[index] = templateParam;
}
