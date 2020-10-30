#pragma once
#include <map>
#include <memory>
#include "graph/nodes/AbstractNode.hpp"

class IAlgorithmEvaluator {
public:
    virtual std::shared_ptr<std::map<std::string, std::string>> evaluate(std::map<std::string, std::shared_ptr<AbstractNode>>& nodes) = 0;
};
