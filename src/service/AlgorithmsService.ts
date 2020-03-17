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
		const edges = data.edges
			.valueSeq()
			.map(edge => ({
				from: edge.startNodeId,
				to: edge.endNodeId,
				paramIndex: edge.endParamIndex
			}))
			.toArray()

		const nodes = data.nodes.map(node => ({
			name: node.name,
			nodeType: node.nodeType,
			degree: node.params.length
		}))

		const automatonInputs = nodes
			.filter(node => node.nodeType === 'inputAutomaton')
			.map((node, id) => {
				const automatonData = data.automatons.get(id)
				const automatonString = automatonData
					? exportData(automatonData)
					: ''

				return {
					value: automatonString,
					degree: node.degree
				}
			})
			.toJS()

		const stringInputs = nodes
			.filter(node => node.nodeType === 'inputString')
			.map((node, id) => ({
				degree: node.degree,
				value: data.stringValues.get(id, '')
			}))
			.toJS()

		const outputs = nodes
			.filter(node => node.nodeType === 'output')
			.map(node => ({
				degree: node.degree
			}))
			.toJS()

		const algorithmNodes = nodes
			.filter(node => node.nodeType === 'algorithm')
			.map(node => ({
				name: node.name,
				degree: node.degree
			}))
			.toJS()

		const automatonOutputs = nodes
			.filter(node => node.nodeType === 'outputAutomaton')
			.map(node => ({
				degree: node.degree
			}))
			.toJS()

		const dotOutputs = nodes
			.filter(node => node.nodeType === 'outputDot')
			.map(node => ({
				degree: node.degree
			}))
			.toJS()

		console.log('request', {
			algorithmNodes,
			automatonInputs,
			stringInputs,
			outputs,
			automatonOutputs,
			dotOutputs,
			edges
		})

		const response = await fetch(this.url, {
			method: 'POST',
			headers: {
				'Content-Type': 'text/plain'
			},
			body: JSON.stringify({
				algorithmNodes,
				automatonInputs,
				stringInputs,
				outputs,
				automatonOutputs,
				dotOutputs,
				edges
			}),
			referrerPolicy: 'no-referrer'
		}).then(res => res.json())

		console.log('response', response)
	}
}

export default AlgorithmService
