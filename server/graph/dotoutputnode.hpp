#ifndef ALIB_WEB_DOTOUTPUTNODE_HPP
#define ALIB_WEB_DOTOUTPUTNODE_HPP

#include <string>
#include <common/EvalHelper.h>
#include <cpprest/json.h>
#include "utility.hpp"
#include "outputnode.hpp"


class DotOutputNode : public OutputNode {
public:
    explicit DotOutputNode(const std::string & id) : OutputNode(id) {}

    explicit DotOutputNode(const std::string & id, web::json::object & jsonObject) : OutputNode(id) {}

    void evaluate(abstraction::TemporariesHolder & environment) override {
        auto res = abstraction::EvalHelper::evalAlgorithm(environment, "convert::DotConverter", {},
                                                          params,abstraction::AlgorithmCategories::AlgorithmCategory::NONE);

        result = abstractValueToString(res);
    }
};

#endif //ALIB_WEB_DOTOUTPUTNODE_HPP
