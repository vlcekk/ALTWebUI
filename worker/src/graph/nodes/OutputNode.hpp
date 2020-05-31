#ifndef ALIB_WEB_OUTPUTNODE_HPP
#define ALIB_WEB_OUTPUTNODE_HPP

#include <string>
#include <abstraction/TemporariesHolder.h>
#include <alib/vector>
#include "graph/nodes/AbstractNode.hpp"
#include "util/utility.hpp"

class OutputNode : public AbstractNode {
public:
    explicit OutputNode(const std::string & id, const ext::vector<std::string> & templateParams = {});
    explicit OutputNode(const std::string & id, const Json::Value & jsonObject);

    bool isOutput() const final;
    bool isInput() const final;
    std::string & getResult() override;

    void evaluate(abstraction::TemporariesHolder & environment) override;

protected:
    std::string result;
};


#endif //ALIB_WEB_OUTPUTNODE_HPP
