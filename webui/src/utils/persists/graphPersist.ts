import { Map } from 'immutable'
import { AlgorithmGraph } from 'interfaces/AlgorithmGraph'

export const objectToGraph = (g: any): AlgorithmGraph => {
    const nodesObj = g.nodes || {}
    const edgesObj = g.edges || {}
    const outputValuesObj = g.outputValues || {}

    const convertedNodes: any = {}
    Object.entries(nodesObj).forEach(([id, node]: any) => {
        let value = node.value
        if (node.nodeType === 'subCanvas' && value) value = objectToGraph(value)
        convertedNodes[id] = { ...node, value }
    })

    return {
        nodes: Map<string, any>(convertedNodes),
        edges: Map<string, any>(edgesObj),
        outputValues: Map<string, any>(outputValuesObj)
    }
}

export const graphToObject = (graph: AlgorithmGraph) => ({
    nodes: graph.nodes.toJS(),
    edges: graph.edges.toJS(),
    outputValues: graph.outputValues.toJS()
})