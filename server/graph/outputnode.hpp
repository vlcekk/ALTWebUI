//
// Created by michael on 3/7/20.
//

#ifndef ALIB_WEB_OUTPUTNODE_HPP
#define ALIB_WEB_OUTPUTNODE_HPP

#include <cpprest/json.h>
#include "abstractnode.hpp"

class OutputNode : public AbstractNode {
public:
    OutputNode() : AbstractNode(1) {}

    explicit OutputNode(web::json::object & jsonObject) : OutputNode() {}

    [[nodiscard]] bool isOutput() const final {
        return true;
    }

    [[nodiscard]] std::string getResult() const {
        return result;
    }

private:
    std::string result;
};


#endif //ALIB_WEB_OUTPUTNODE_HPP
