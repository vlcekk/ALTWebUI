#ifndef ALIB_WEB_DOTOUTPUTNODE_HPP
#define ALIB_WEB_DOTOUTPUTNODE_HPP

#include <string>
#include <common/EvalHelper.h>
#include "../utility.hpp"
#include "OutputNode.hpp"


class DotOutputNode : public OutputNode {
public:
    using OutputNode::OutputNode;

    void evaluate(abstraction::TemporariesHolder & environment) override {
        auto res = abstraction::EvalHelper::evalAlgorithm(environment, "convert::DotConverter", {},
                                                          getParamsVec(),abstraction::AlgorithmCategories::AlgorithmCategory::NONE);

        result = abstractValueToString(res);
    }
};

#endif //ALIB_WEB_DOTOUTPUTNODE_HPP
