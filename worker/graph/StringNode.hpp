//
// Created by michael on 3/7/20.
//

#ifndef ALIB_WEB_STRINGNODE_HPP
#define ALIB_WEB_STRINGNODE_HPP

#include <string>
#include <utility>
#include <abstraction/ValueHolder.hpp>
#include <json/json.h>
#include "AbstractNode.hpp"


class StringNode : public AbstractNode {
public:
    StringNode(const std::string & id, const std::string & value, int degree) : AbstractNode(id, degree) {
       setParam(std::make_shared<abstraction::ValueHolder<std::string>>(
                std::string(value), true), 0);
    }

    StringNode(const std::string & id, const Json::Value & jsonObject) : AbstractNode(id, jsonObject) {
        setParam(std::make_shared<abstraction::ValueHolder<std::string>>(
                jsonObject["value"].asString(), true), 0);
    }

    [[nodiscard]] bool isOutput() const final {
        return false;
    }

    void evaluate(abstraction::TemporariesHolder & environment) override {
        passResultToChilds(params[0]);
    }
};


#endif //ALIB_WEB_STRINGNODE_HPP
