import { Map } from 'immutable'
import { Algorithm } from '../interfaces/Algorithms'
import { AlgorithmGraphState } from '../reducers/algorithmData'
import exportData from '../utils/export/txt-fit'

export interface IAlgorithmService {
	readonly url: string
	fetchAlgorithms(): Promise<Algorithm[]>
	evaluate(data: AlgorithmGraphState): Promise<Map<string, string>>
}

class AlgorithmService implements IAlgorithmService {
	readonly url: string

	constructor(url: string) {
		this.url = url
	}

	fetchAlgorithms = () =>
		fetch(`${this.url}`)
			.then(res => res.json())
			.then(algorithms => (algorithms as Algorithm[]) ?? [])

	evaluate = async (
		data: AlgorithmGraphState
	): Promise<Map<string, string>> => {
		const edges = data.edges
			.valueSeq()
			.map(edge => ({
				from: edge.startNodeId,
				to: edge.endNodeId,
				paramIndex: edge.endParamIndex
			}))
			.toArray()

		const nodes = data.nodes.toSeq().map(node => ({
			name: node.name,
			templateParams: node.templateParams,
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
				templateParams: node.templateParams,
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
			})
		}).then(res => res.json())

		if (response.error) throw new Error(response.error)

		return Map<string, string>(response)
	}
}

export default AlgorithmService
