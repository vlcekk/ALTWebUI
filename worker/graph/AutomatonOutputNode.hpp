#ifndef ALIB_WEB_AUTOMATONOUTPUTNODE_HPP
#define ALIB_WEB_AUTOMATONOUTPUTNODE_HPP

#include <string>
#include <common/EvalHelper.h>
#include "../utility.hpp"
#include "OutputNode.hpp"


class AutomatonOutputNode : public OutputNode {
public:
    using OutputNode::OutputNode;

    void evaluate(abstraction::TemporariesHolder & environment) override {
        auto res = abstraction::EvalHelper::evalAlgorithm(environment, "string::Compose", {},
                                                       getParamsVec(),abstraction::AlgorithmCategories::AlgorithmCategory::NONE);

        result = abstractValueToString(res);
    }
};

#endif //ALIB_WEB_AUTOMATONOUTPUTNODE_HPP
