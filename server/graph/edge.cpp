#include "./edge.hpp"


std::shared_ptr<Node> Edge::getSource() const {
    return source;
}

std::shared_ptr<Node> Edge::getDrain() const {
    return drain;
}

int Edge::getParamIndex() const {
    return paramIndex;
}
