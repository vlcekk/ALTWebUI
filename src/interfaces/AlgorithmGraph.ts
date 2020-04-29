import { Map } from 'immutable'
import AlgorithmNode, { isAlgorithmNode } from './AlgorithmNode'
import AlgorithmEdge, { isAlgorithmEdge } from './AlgorithmEdge'
import { isObject } from '../utils/typeGuards'

export interface AlgorithmGraph {
	nodes: Map<string, AlgorithmNode>
	edges: Map<string, AlgorithmEdge>
	outputValues: Map<string, string>
}

export const algorithmGraphFromJSON = (jsonString: string): AlgorithmGraph => {
	const json = JSON.parse(jsonString)

	if (
		!json.nodes ||
		!json.edges ||
		!isObject(json.nodes) ||
		!isObject(json.edges)
	)
		throw new Error('Invalid JSON structure')

	if (!Object.values(json.nodes).every((node: any) => isAlgorithmNode(node)))
		throw new Error('Invalid node structure')
	
	if (!Object.values(json.edges).every((edge: any) => isAlgorithmEdge(edge)))
		throw new Error('Invalid edge structure')
		

	return {
		nodes: Map<string, AlgorithmNode>(json.nodes),
		edges: Map<string, AlgorithmEdge>(json.edges),
		outputValues: Map<string, string>()
	}
}
