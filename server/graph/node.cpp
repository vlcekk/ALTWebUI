#include <algorithm>
#include "node.hpp"

void Node::addEdgeOut(const std::shared_ptr<Edge> & edge) {
    edgesOut.insert(edge);
}

void Node::addEdgeIn(const std::shared_ptr<Edge> & edge) {
    edgesIn.insert(edge);
}

void Node::setParam(const std::shared_ptr<abstraction::Value> & value, int index) {
    params[index] = value;
}

bool Node::removeEdgeIn(const std::shared_ptr<Edge> & edge) {
    return edgesIn.erase(edge);
}

bool Node::removeEdgeOut(const std::shared_ptr<Edge> & edge) {
    return edgesOut.erase(edge);
}

void Node::evaluate(abstraction::TemporariesHolder & environment) {
    result = abstraction::EvalHelper::evalAlgorithm(environment, algorithmName, {}, params,
                                                    abstraction::AlgorithmCategories::AlgorithmCategory::NONE);
}
