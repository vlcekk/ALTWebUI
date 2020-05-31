#ifndef ALIB_WEB_WORKER_NODESFROMJSONBUILDERFACTORY_HPP
#define ALIB_WEB_WORKER_NODESFROMJSONBUILDERFACTORY_HPP

#include "INodesFromJSONBuilderFactory.hpp"

class NodesFromJSONBuilderFactory : public INodesFromJSONBuilderFactory {
public:
    NodesFromJSONBuilderFactory() = default;

    std::shared_ptr<INodesFromJSONBuilder> createBuilder() override;
};


#endif //ALIB_WEB_WORKER_NODESFROMJSONBUILDERFACTORY_HPP
