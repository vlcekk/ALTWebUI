#pragma once

#include <memory>
#include "INodesFromJSONBuilder.hpp"

class INodesFromJSONBuilderFactory {
public:
    virtual std::shared_ptr<INodesFromJSONBuilder> createBuilder() = 0;
};
