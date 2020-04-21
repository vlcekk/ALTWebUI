import { Map } from 'immutable'
import AlgorithmNode from './AlgorithmNode'
import AlgorithmEdge from './AlgorithmEdge'

export interface AlgorithmGraph {
	nodes: Map<string, AlgorithmNode>
	edges: Map<string, AlgorithmEdge>
	outputValues: Map<string, string>
}
