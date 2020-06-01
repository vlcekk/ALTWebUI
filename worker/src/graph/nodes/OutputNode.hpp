#ifndef ALIB_WEB_OUTPUTNODE_HPP
#define ALIB_WEB_OUTPUTNODE_HPP

#include <string>
#include <abstraction/TemporariesHolder.h>
#include <alib/vector>
#include "graph/nodes/AbstractNode.hpp"
#include "util/utility.hpp"

/**
 * class representing an output
 */
class OutputNode : public AbstractNode {
public:
    explicit OutputNode(const std::string & id, const ext::vector<std::string> & templateParams = {});
    explicit OutputNode(const std::string & id, const Json::Value & jsonObject);

    [[nodiscard]] bool isOutput() const final;
    [[nodiscard]] bool isInput() const final;

    /**
     * @return Output in the form of a string
     */
    std::string & getResult() override;

    /**
     * Retrieves the parameter on index 0 and converts it to a string value
     */
    void evaluate(abstraction::TemporariesHolder & environment) override;

protected:
    std::string result;
};


#endif //ALIB_WEB_OUTPUTNODE_HPP
