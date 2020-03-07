//
// Created by michael on 3/7/20.
//

#ifndef ALIB_WEB_STRINGNODE_HPP
#define ALIB_WEB_STRINGNODE_HPP

#include <string>
#include <utility>
#include <abstraction/ValueHolder.hpp>
#include "abstractnode.hpp"


class StringNode : public AbstractNode {
public:
    explicit StringNode(const std::string & value) : AbstractNode(0) {
       setParam(std::make_shared<abstraction::ValueHolder<std::string>>(
                std::string(value), true), 0);
    }

    bool isOutput() const final {
        return false;
    }

    void evaluate(abstraction::TemporariesHolder & environment) override {
        passResultToChilds(params[0]);
    }
};


#endif //ALIB_WEB_STRINGNODE_HPP
