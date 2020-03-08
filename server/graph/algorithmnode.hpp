//
// Created by michael on 3/7/20.
//

#ifndef ALIB_WEB_ALGORITHMNODE_HPP
#define ALIB_WEB_ALGORITHMNODE_HPP

#include <string>
#include <utility>
#include <cpprest/json.h>
#include "abstractnode.hpp"


class AlgorithmNode : public AbstractNode {
public:
    AlgorithmNode(std::string algorithmName, int degree) : AbstractNode(degree),
                                                           algorithmName(std::move(algorithmName)) {}

    explicit AlgorithmNode(web::json::object & jsonObject) : AlgorithmNode(jsonObject["name"].as_string(),
                                                                           jsonObject["degree"].as_integer()) {}

    [[nodiscard]] bool isOutput() const final {
        return false;
    }

private:
    const std::string algorithmName;
};


#endif //ALIB_WEB_ALGORITHMNODE_HPP
