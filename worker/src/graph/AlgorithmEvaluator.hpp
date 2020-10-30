#pragma once
#include <environment/Environment.h>
#include <forward_list>
#include <graph/IAlgorithmEvaluator.hpp>
#include <map>
#include <memory>
#include <string>
#include <utility>
#include "graph/nodes/AbstractNode.hpp"
#include "topSort.hpp"


class AlgorithmEvaluator : public IAlgorithmEvaluator {
public:
    std::shared_ptr<std::map<std::string, std::string>> evaluate(std::map<std::string, std::shared_ptr<AbstractNode>>& nodes) override;
};
