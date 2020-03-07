#include "./edge.hpp"


std::shared_ptr<AbstractNode> Edge::getNode() const {
    return drain;
}

int Edge::getParamIndex() const {
    return paramIndex;
}
