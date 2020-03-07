//
// Created by michael on 3/7/20.
//

#ifndef ALIB_WEB_AUTOMATONNODE_HPP
#define ALIB_WEB_AUTOMATONNODE_HPP

#include <string>
#include <utility>
#include <common/EvalHelper.h>
#include "stringnode.hpp"


class AutomatonNode : public StringNode {
public:
    using StringNode::StringNode;

    void evaluate(abstraction::TemporariesHolder & environment) override {
        auto result = abstraction::EvalHelper::evalAlgorithm(environment, "string::Parse", {"automaton::Automaton"},
                                                             params,
                                                             abstraction::AlgorithmCategories::AlgorithmCategory::NONE);

        passResultToChilds(result);
    }
};


#endif //ALIB_WEB_AUTOMATONNODE_HPP
