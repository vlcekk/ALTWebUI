#include "AlgorithmNode.hpp"
#include <common/AlgorithmCategories.hpp>
#include <common/EvalHelper.h>

AlgorithmNode::AlgorithmNode(const std::string & id, std::string algorithmName, const ext::vector<std::string> & templateParams)
    : AbstractNode(id, templateParams), algorithmName(std::move(algorithmName)) {}

AlgorithmNode::AlgorithmNode(const std::string & id, const Json::Value & jsonObject)
    : AbstractNode(id, jsonObject), algorithmName(jsonObject["name"].asString()) {}

bool AlgorithmNode::isOutput() const {
    return false;
}

bool AlgorithmNode::isInput() const {
    return false;
}

void AlgorithmNode::evaluate(abstraction::TemporariesHolder & environment) {
    auto result = abstraction::EvalHelper::evalAlgorithm(environment, algorithmName, templateParams, getParamsVec(), abstraction::AlgorithmCategories::AlgorithmCategory::NONE);
    passResultToChilds(result);
}