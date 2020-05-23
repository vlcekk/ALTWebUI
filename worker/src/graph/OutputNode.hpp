#ifndef ALIB_WEB_OUTPUTNODE_HPP
#define ALIB_WEB_OUTPUTNODE_HPP

#include <stdexcept>
#include <json/json.h>
#include <registry/Registry.h>
#include <abstraction/ValueHolder.hpp>
#include <abstraction/TemporariesHolder.h>
#include "../utility.hpp"
#include "AbstractNode.hpp"


class OutputNode : public AbstractNode {
public:
    explicit OutputNode(const std::string & id, const ext::vector<std::string> & templateParams = {}) : AbstractNode(id, templateParams) {}

    explicit OutputNode(const std::string & id, const Json::Value & jsonObject) : AbstractNode(id, jsonObject) {}

    [[nodiscard]] bool isOutput() const final {
        return true;
    }

    [[nodiscard]] bool isInput() const final {
        return false;
    }

    [[nodiscard]] std::string & getResult() override {
        return result;
    }

    void evaluate(abstraction::TemporariesHolder & environment) override {
        auto str = abstractValueToString(params[0]);

        // remove newline
        result = str.substr(0, str.length() > 0 ? str.length() - 1 : 0);
    }

protected:
    std::string result;
};


#endif //ALIB_WEB_OUTPUTNODE_HPP
