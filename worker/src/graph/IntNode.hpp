#ifndef ALIB_WEB_INTNODE_HPP
#define ALIB_WEB_INTNODE_HPP

#include <string>
#include <json/json.h>
#include "../graph/InputNode.hpp"

class IntNode : public InputNode<int> {
public:
    IntNode(const std::string & id, int value, const ext::vector<std::string> & templateParams)
        : InputNode(id, value, templateParams) {}

        IntNode(const std::string & id, const Json::Value & json) : InputNode(id, json["value"].asInt(), {}) {}
};

#endif //ALIB_WEB_INTNODE_HPP
