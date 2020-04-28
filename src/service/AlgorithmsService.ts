import { Map, Seq } from 'immutable'
import { AlgorithmGraph } from '../interfaces/AlgorithmGraph'
import exportData from '../utils/export/txt-fit'
import StateData, { emptyAutomaton } from '../interfaces/StateData'
import AlgorithmNode, { AlgorithmNodeType } from '../interfaces/AlgorithmNode'
import { EvaluateResponse } from '../interfaces/EvaluateResponse'

export interface IAlgorithmService {
	readonly url: string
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
				.filter(
					(node) =>
						node.nodeType === 'inputInt' &&
						typeof node.value === 'number'
				)
				.map((node) => ({
					value: node.value
				}))
				.toJS(),

			doubles: nodes
				.filter(
					(node) =>
						node.nodeType === 'inputDouble' &&
						typeof node.value === 'number'
				)
				.map((node) => ({
					value: node.value
				}))
				.toJS(),

			bools: nodes
				.filter(
					(node) =>
						node.nodeType === 'inputBoolean' &&
						typeof node.value === 'boolean'
				)
				.map((node) => ({
					value: node.value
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

		let response: EvaluateResponse

		try {
			response = await fetch(this.url, {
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
		} catch (e) {
			console.error(e)
			throw new Error('Error while communicating with the server')
		}

		if (response.error) throw new Error(response.error)

		return Map<string, string>((response.outputs as any) ?? {})
	}
}

export default AlgorithmService
