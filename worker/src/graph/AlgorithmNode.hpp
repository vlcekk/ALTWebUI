#ifndef ALIB_WEB_ALGORITHMNODE_HPP
#define ALIB_WEB_ALGORITHMNODE_HPP

#include <string>
#include <utility>
#include <stdexcept>
#include <common/EvalHelper.h>
#include <json/json.h>
#include "AbstractNode.hpp"


class AlgorithmNode : public AbstractNode {
public:
    AlgorithmNode(const std::string & id, std::string algorithmName, const ext::vector<std::string> & templateParams)
        : AbstractNode(id, templateParams), algorithmName(std::move(algorithmName)) {}

    AlgorithmNode(const std::string & id, const Json::Value & jsonObject)
        : AbstractNode(id, jsonObject), algorithmName(jsonObject["name"].asString()) {}


    [[nodiscard]] bool isOutput() const override {
        return false;
    }

    [[nodiscard]] bool isInput() const override {
        return false;
    }

    void evaluate(abstraction::TemporariesHolder & environment) override {
        auto result = abstraction::EvalHelper::evalAlgorithm(environment, algorithmName, templateParams, getParamsVec(), abstraction::AlgorithmCategories::AlgorithmCategory::NONE);
        passResultToChilds(result);
    }

private:
    const std::string algorithmName;
};


#endif //ALIB_WEB_ALGORITHMNODE_HPP
