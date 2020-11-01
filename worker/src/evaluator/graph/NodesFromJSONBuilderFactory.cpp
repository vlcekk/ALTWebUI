#include "NodesFromJSONBuilder.hpp"
#include "NodesFromJSONBuilderFactory.hpp"

std::shared_ptr<INodesFromJSONBuilder> NodesFromJSONBuilderFactory::createBuilder()
{
    return std::make_shared<NodesFromJSONBuilder>();
}
