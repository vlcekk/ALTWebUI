#pragma once

#include "INodesFromJSONBuilderFactory.hpp"

class NodesFromJSONBuilderFactory : public INodesFromJSONBuilderFactory {
public:
    NodesFromJSONBuilderFactory() = default;

    std::shared_ptr<INodesFromJSONBuilder> createBuilder() override;
};
