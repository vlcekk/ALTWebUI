#include "NodesFromJSONBuilderFactory.hpp"
#include "NodesFromJSONBuilder.hpp"

std::shared_ptr<INodesFromJSONBuilder> NodesFromJSONBuilderFactory::createBuilder() {
    return std::make_shared<NodesFromJSONBuilder>();
}
