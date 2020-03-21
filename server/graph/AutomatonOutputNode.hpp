#ifndef ALIB_WEB_AUTOMATONOUTPUTNODE_HPP
#define ALIB_WEB_AUTOMATONOUTPUTNODE_HPP

#include <string>
#include <common/EvalHelper.h>
#include <cpprest/json.h>
#include "utility.hpp"
#include "OutputNode.hpp"


class AutomatonOutputNode : public OutputNode {
public:
    explicit AutomatonOutputNode(const std::string & id) : OutputNode(id) {}

    explicit AutomatonOutputNode(const std::string & id, web::json::object & jsonObject) : OutputNode(id) {}

    void evaluate(abstraction::TemporariesHolder & environment) override {
        auto res = abstraction::EvalHelper::evalAlgorithm(environment, "string::Compose", {},
                                                       params,abstraction::AlgorithmCategories::AlgorithmCategory::NONE);

        result = abstractValueToString(res);
    }
};

#endif //ALIB_WEB_AUTOMATONOUTPUTNODE_HPP
