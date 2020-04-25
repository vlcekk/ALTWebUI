import { Map, Seq } from 'immutable'
import { Algorithm } from '../interfaces/Algorithms'
import { AlgorithmGraph } from '../interfaces/AlgorithmGraph'
import exportData from '../utils/export/txt-fit'
import StateData, { emptyAutomaton } from '../interfaces/StateData'
import AlgorithmNode, { AlgorithmNodeType } from '../interfaces/AlgorithmNode'

export interface IAlgorithmService {
	readonly url: string
	fetchAlgorithms(): Promise<Algorithm[]>
	evaluate(data: AlgorithmGraph): Promise<Map<string, string>>
}

const nodesToArray = (
	nodes: Seq.Keyed<string, AlgorithmNode>,
	filterType: AlgorithmNodeType
) => {
	return nodes
		.valueSeq()
		.filter((node) => node.nodeType === filterType)
		.map((node) => node.id)
		.toArray()
}

class AlgorithmService implements IAlgorithmService {
	readonly url: string

	constructor(url: string) {
		this.url = url
	}

	fetchAlgorithms = () =>
		fetch(`${this.url}`)
			.then((res) => res.json())
			.then((algorithms) => (algorithms as Algorithm[]) ?? [])

	evaluate = async (data: AlgorithmGraph): Promise<Map<string, string>> => {
		const edges = data.edges
			.valueSeq()
			.map((edge) => ({
				from: edge.startNodeId,
				to: edge.endNodeId,
				paramIndex: edge.endParamIndex
			}))
			.toArray()

		const nodes = data.nodes.toSeq()

		const inputs = {
			automatons: nodes
				.filter((node) => node.nodeType === 'inputAutomaton')
				.map((node) => ({
					value: exportData(
						(node?.value as StateData) ?? emptyAutomaton
					)
				}))
				.toJS(),

			strings: nodes
				.filter((node) => node.nodeType === 'inputString')
				.map((node) => ({
					value: typeof node.value === 'string' ? node.value : ''
				}))
				.toJS(),

			ints: nodes
				.filter((node) => node.nodeType === 'inputInt')
				.map((node) => ({
					value:
						typeof node.value === 'number' ? node.value : undefined
				}))
				.toJS(),

			doubles: nodes
				.filter((node) => node.nodeType === 'inputDouble')
				.map((node) => ({
					value:
						typeof node.value === 'number' ? node.value : undefined
				}))
				.toJS(),

			bools: nodes
				.filter((node) => node.nodeType === 'inputBoolean')
				.map((node) => ({
					value:
						typeof node.value === 'boolean' ? node.value : undefined
				}))
				.toJS()
		}

		const algorithms = nodes
			.filter((node) => node.nodeType === 'algorithm')
			.map((node) => ({
				name: node.name,
				templateParams: node.templateParams
			}))
			.toJS()

		const outputs = {
			outputs: nodesToArray(nodes, 'output'),
			dotOutputs: nodesToArray(nodes, 'outputDot'),
			automatonOutputs: nodesToArray(nodes, 'outputAutomaton')
		}

		console.log({
			algorithms,
			inputs,
			outputs,
			edges
		})

		const response = await fetch(this.url, {
			method: 'POST',
			headers: {
				'Content-Type': 'text/plain'
			},
			body: JSON.stringify({
				algorithms,
				inputs,
				outputs,
				edges
			})
		}).then((res) => res.json())

		if (response.error) throw new Error(response.error)

		return Map<string, string>(response)
	}
}

export default AlgorithmService
