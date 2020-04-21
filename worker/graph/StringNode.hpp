#ifndef ALIB_WEB_STRINGNODE_HPP
#define ALIB_WEB_STRINGNODE_HPP

#include <string>
#include <utility>
#include <abstraction/ValueHolder.hpp>
#include <json/json.h>
#include "InputNode.hpp"


class StringNode : public InputNode<std::string> {
public:
    StringNode(const std::string & id, const std::string & value, const ext::vector<std::string> & templateParams) : InputNode(id, value, templateParams) {}

    StringNode(const std::string & id, const Json::Value & jsonObject)
        : InputNode(id, jsonObject["value"].asString(), {}) {}
};


#endif //ALIB_WEB_STRINGNODE_HPP
