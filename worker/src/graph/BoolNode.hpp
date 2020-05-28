#ifndef ALIB_WEB_BOOLNODE_HPP
#define ALIB_WEB_BOOLNODE_HPP

#include <string>
#include <json/json.h>
#include "../graph/InputNode.hpp"

class BoolNode : public InputNode<bool> {
public:
    BoolNode(const std::string & id, bool value, const ext::vector<std::string> & templateParams)
            : InputNode(id, value, templateParams) {}

    BoolNode(const std::string & id, const Json::Value & json) : InputNode(id, json["value"].asBool(), {}) {}
};

#endif //ALIB_WEB_INTNODE_HPP
