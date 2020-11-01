#pragma once
#include <map>
#include <memory>
#include <string>

class AbstractNode;

class AlgorithmEvaluator {
public:
    std::map<std::string, std::string> evaluate(std::map<std::string, std::shared_ptr<AbstractNode>>& nodes);
};
