#pragma once

#include <memory>

class INodesFromJSONBuilder;

class INodesFromJSONBuilderFactory {
public:
    virtual std::shared_ptr<INodesFromJSONBuilder> createBuilder() = 0;
};
