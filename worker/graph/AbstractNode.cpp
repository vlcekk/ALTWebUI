#include "AbstractNode.hpp"


void AbstractNode::createEdge(const std::shared_ptr<AbstractNode> & to, int paramIndex) {
    edges.insert(Edge(to, paramIndex));
    ++(to->degree);
}

void AbstractNode::passResultToChilds(const std::shared_ptr<abstraction::Value> & result) {
    for (const auto & edge : edges)
        edge.getNode()->setParam(result, edge.getParamIndex());
}