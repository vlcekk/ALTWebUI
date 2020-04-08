//
// Created by michael on 3/7/20.
//

#ifndef ALIB_WEB_ALGORITHMNODE_HPP
#define ALIB_WEB_ALGORITHMNODE_HPP

#include <string>
#include <utility>
#include <common/EvalHelper.h>
#include <json/json.h>
#include "AbstractNode.hpp"


class AlgorithmNode : public AbstractNode {
public:
    AlgorithmNode(const std::string & id, std::string algorithmName, int degree, const ext::vector<std::string> & templateParams = {})
        : AbstractNode(id, degree, templateParams), algorithmName(std::move(algorithmName)) {}

    AlgorithmNode(const std::string & id, const Json::Value & jsonObject)
        : AbstractNode(id, jsonObject), algorithmName(jsonObject["name"].asString()) {}


    [[nodiscard]] bool isOutput() const  {
        return false;
    }

    void evaluate(abstraction::TemporariesHolder & environment) override {
        auto result = abstraction::EvalHelper::evalAlgorithm(environment, algorithmName, templateParams, params, abstraction::AlgorithmCategories::AlgorithmCategory::NONE);
        passResultToChilds(result);
    }

private:
    const std::string algorithmName;
};


#endif //ALIB_WEB_ALGORITHMNODE_HPP
