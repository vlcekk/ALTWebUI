#ifndef ALIB_WEB_STRINGNODE_HPP
#define ALIB_WEB_STRINGNODE_HPP

#include <string>
#include <alib/vector>
#include <json/json.h>
#include "graph/nodes/InputNode.hpp"

/**
 * InputNode representing a string value
 */
class StringNode : public InputNode<std::string> {
public:
    StringNode(const std::string & id, const std::string & value, const ext::vector<std::string> & templateParams);
    StringNode(const std::string & id, const Json::Value & jsonObject);
};


#endif //ALIB_WEB_STRINGNODE_HPP
