#ifndef ALIB_WEB_WORKER_INODESFROMJSONBUILFERFACTORY_HPP
#define ALIB_WEB_WORKER_INODESFROMJSONBUILFERFACTORY_HPP

#include <memory>
#include "INodesFromJSONBuilder.hpp"

class INodesFromJSONBuilderFactory {
public:
    virtual std::shared_ptr<INodesFromJSONBuilder> createBuilder() = 0;
};

#endif //ALIB_WEB_WORKER_INODESFROMJSONBUILFERFACTORY_HPP
