//
// Created by michael on 3/7/20.
//

#ifndef ALIB_WEB_ALGORITHMNODE_HPP
#define ALIB_WEB_ALGORITHMNODE_HPP

#include <string>
#include <utility>
#include <cpprest/json.h>
#include <common/EvalHelper.h>
#include "AbstractNode.hpp"


class AlgorithmNode : public AbstractNode {
public:
    AlgorithmNode(const std::string & id, std::string algorithmName, int degree, const ext::vector<std::string> & templateParams = {})
        : AbstractNode(id, degree, templateParams), algorithmName(std::move(algorithmName)) {}

    explicit AlgorithmNode(const std::string & id, web::json::object & jsonObject)
            : AlgorithmNode(id,jsonObject["name"].as_string(),jsonObject["degree"].as_integer()) {
        for (const auto & templateParam : jsonObject["templateParams"].as_array())
            this->templateParams.push_back(templateParam.as_string());
    }

    [[nodiscard]] bool isOutput() const final {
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
