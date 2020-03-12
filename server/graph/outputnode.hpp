//
// Created by michael on 3/7/20.
//

#ifndef ALIB_WEB_OUTPUTNODE_HPP
#define ALIB_WEB_OUTPUTNODE_HPP

#include <stdexcept>
#include <cpprest/json.h>
#include <registry/Registry.h>
#include <abstraction/ValueHolder.hpp>
#include <abstraction/TemporariesHolder.h>
#include "abstractnode.hpp"


class OutputNode : public AbstractNode {
public:
    explicit OutputNode(const std::string & id) : AbstractNode(id, 1) {}

    explicit OutputNode(const std::string & id, web::json::object & jsonObject) : OutputNode(id) {}

    [[nodiscard]] bool isOutput() const final {
        return true;
    }

    [[nodiscard]] std::string & getResult() override {
        return result;
    }

    void evaluate(abstraction::TemporariesHolder & environment) override {
        auto value = params[0];

        std::shared_ptr<abstraction::OperationAbstraction> op = abstraction::Registry::getValuePrinterAbstraction(value->getType());

        std::ostringstream oss;
        op->attachInput(value,0);
        op->attachInput(std::make_shared<abstraction::ValueHolder<std::ostream &>>(oss,false),1);

        if (!op->eval())
            throw std::logic_error("This probably shouldn't happen");

        auto streamString = oss.str();

        // remove newline
        result = streamString.substr(0, streamString.length() > 0 ? streamString.length() - 1 : 0);
    }

private:
    std::string result;
};


#endif //ALIB_WEB_OUTPUTNODE_HPP
