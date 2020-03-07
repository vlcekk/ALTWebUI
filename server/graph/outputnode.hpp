//
// Created by michael on 3/7/20.
//

#ifndef ALIB_WEB_OUTPUTNODE_HPP
#define ALIB_WEB_OUTPUTNODE_HPP

#include "abstractnode.hpp"

class OutputNode : public AbstractNode {
public:
    OutputNode() : AbstractNode(1) {}

    bool isOutput() const final {
        return true;
    }

    std::string getResult() const {
        return result;
    }

private:
    std::string result;
};


#endif //ALIB_WEB_OUTPUTNODE_HPP
