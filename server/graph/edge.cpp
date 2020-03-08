#include "./edge.hpp"


std::shared_ptr<AbstractNode> Edge::getNode() const {
    return node;
}

int Edge::getParamIndex() const {
    return paramIndex;
}
