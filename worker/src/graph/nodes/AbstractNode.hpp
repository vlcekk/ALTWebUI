#ifndef ALIB_WEB_ABSTRACTNODE_HPP
#define ALIB_WEB_ABSTRACTNODE_HPP

#include <memory>
#include <stdexcept>
#include <string>
#include <json/value.h>
#include <alib/vector>
#include <abstraction/TemporariesHolder.h>
#include "graph/Edge.hpp"
#include "util/exception.hpp"

class NodeException : public std::logic_error {
public:
    explicit NodeException(const std::string & msg) : std::logic_error(msg) {}
};

/**
 * Abstract class representing a single node in algorithm graph
 */
class AbstractNode {
public:
    /**
     * Constructs a node with id and given template parameters
     * @param id
     * @param templateParams
     */
    AbstractNode(const std::string & id, const ext::vector<std::string> & templateParams);
    AbstractNode(const std::string & id, const Json::Value & json);

    virtual ~AbstractNode() = default;

    /**
     * Creates an edge to a given node and parameter index
     * @param to Node to create an edge to
     * @param paramIndex index of the parameter in the destination node
     */
    void createEdge(const std::shared_ptr<AbstractNode> & to, int paramIndex);

    /**
     * Removes edge
     * @param edge
     * @return true if the edge was found and removed, false if no edge was removed
     */
    bool removeEdge(const Edge & edge);

    [[nodiscard]] const std::string & getId() const;

    /**
     * @return The total number of parent nodes
     */
    [[nodiscard]] int getInDegree() const;

    /**
     * @return Set of edges to child nodes
     */
    [[nodiscard]] const std::set<Edge> & getEdges() const;

    /**
     * @return Map of received parameters
     */
    [[nodiscard]] const std::map<int, std::shared_ptr<abstraction::Value>> & getParams() const;

    /**
     * Evaluates the node with given parameters and template parameters
     * @param environment Environment in which the node will be evaluated
     */
    virtual void evaluate(abstraction::TemporariesHolder & environment) = 0;

    /**
     * Returns the result of the node, is not implemented by default
     * @throws NotImplementedException
     * @return The result of evaluation
     */
    virtual std::string & getResult();

    [[nodiscard]] virtual bool isOutput() const = 0;
    [[nodiscard]] virtual bool isInput() const = 0;

protected:
    const std::string id;
    int inDegree;
    std::set<Edge> edges;
    std::map<int, std::shared_ptr<abstraction::Value>> params;
    ext::vector<std::string> templateParams;

    void setParam(const std::shared_ptr<abstraction::Value> & value, unsigned int index) {
        params[index] = value;
    }

    /**
     * Helper function that passes the result to all child nodes
     * @param result value to be passed to childs
     */
    void passResultToChilds(const std::shared_ptr<abstraction::Value> & result);
};


#endif //ALIB_WEB_ABSTRACTNODE_HPP
