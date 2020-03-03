import { Algorithms } from '../interfaces/Algorithms'
import algorithms from '../algorithms.json'
import { AlgorithmGraphState } from '../reducers/algorithmData'
import exportData from '../utils/export/txt-fit'

export interface IAlgorithmService {
	readonly url: string
	fetchAlgorithms(): Promise<Algorithms>
	evaluate(data: AlgorithmGraphState): Promise<any>
}

class AlgorithmService implements IAlgorithmService {
	readonly url: string

	constructor(url: string) {
		this.url = url
	}

	fetchAlgorithms = () =>
		Promise.resolve((algorithms as unknown) as Algorithms)

	// TODO write tests for this
	evaluate = async (data: AlgorithmGraphState) => {
		const edges = data.edges.valueSeq()

		const nodes = data.nodes
			.map(node => ({
				name: node.name,
				params: node.params,
				nodeType: node.nodeType,
				resultType: node.resultType,
				edgesIn: edges
					.filter(edge => edge.endNodeId === node.id)
					.map(edge => ({
						nodeId: edge.startNodeId,
						paramIndex: edge.endParamIndex
					}))
					.toArray(),
				edgesOut: edges
					.filter(edge => edge.startNodeId === node.id)
					.map(edge => ({
						nodeId: edge.endNodeId,
						paramIndex: edge.endParamIndex
					}))
					.toArray()
			}))
			.toJS()

		const values = {
			automatons: data.automatons
				.map(automaton => exportData(automaton))
				.toJS(),
			strings: data.stringValues.toJS()
		}

		console.log('request', { nodes, values })

		const response = await fetch(this.url, {
			method: 'POST',
			headers: {
				'Content-Type': 'text/plain'
			},
			body: JSON.stringify({ nodes, values }),
			referrerPolicy: 'no-referrer'
		}).then(res => res.json())

		console.log('response', response)
	}
}

export default AlgorithmService
