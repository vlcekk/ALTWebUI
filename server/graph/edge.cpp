#include "./edge.hpp"


std::shared_ptr<Node> Edge::getNode() const {
    return drain;
}

int Edge::getParamIndex() const {
    return paramIndex;
}
