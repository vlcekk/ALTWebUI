import { Map } from 'immutable'
import AlgorithmNode, {
	InputNodeTypesToParse,
	inputNodeTypesToParse,
	isAlgorithmNode,
	isOutputNode,
	parsedInputType
} from 'interfaces/AlgorithmNode'
import AlgorithmEdge, { isAlgorithmEdge } from './AlgorithmEdge'
import { isObject } from '../utils/typeGuards'
import { emptyAutomaton } from 'interfaces/Automaton'
import Data, { toAutomaton } from 'interfaces/StateData'
import { v4 as uuidv4 } from 'uuid'
import { NodeOutputs } from 'interfaces/NodeOutputs'
import GrammarData, { grammarToString } from 'interfaces/GrammarData'
import { rowToAutomaton, TableAutomaton } from 'interfaces/TableRow'
import { CustomFunction, customFunctionToString } from 'interfaces/CustomFunction'
import { Set } from 'immutable'
import { serializeAutomaton } from 'utils/alt/export/serializers'
import applyMigrations from 'utils/migrations/migrations'


import { AlgorithmParam, AlgorithmParamWithNode } from 'interfaces/Algorithms'

export interface AlgorithmGraph {
	nodes: Map<string, AlgorithmNode>
	edges: Map<string, AlgorithmEdge>
	outputValues: Map<string, NodeOutputs>
}

const CURRENT_JSON_VERSION = 1

export const algorithmGraphFromJSON = (jsonString: string): AlgorithmGraph => {
	const rawJson = JSON.parse(jsonString)
	const json = applyMigrations(rawJson, CURRENT_JSON_VERSION)

	if (
		!json.nodes ||
		!json.edges ||
		!isObject(json.nodes) ||
		!isObject(json.edges)
	)
		throw new Error('Invalid JSON structure.')

	Object.values(json.nodes).forEach((node: any) => {
		if (!isAlgorithmNode(node)) {
			console.error(node)
			throw new Error('Invalid node structure')
		}
	})
	Object.values(json.edges).forEach((edge: any) => {
		if (!isAlgorithmEdge(edge)) {
			console.error(edge)
			throw new Error('Invalid edge structure')
		}
	})

	return {
		nodes: Map<string, AlgorithmNode>(json.nodes),
		edges: Map<string, AlgorithmEdge>(json.edges),
		outputValues: Map<string, NodeOutputs>()
	}
}

const createEdge = (
	from: string,
	to: string,
	edges: Map<string, AlgorithmEdge>
) => {
	const edgeId = uuidv4()

	return edges.set(edgeId, {
		id: edgeId,
		startNodeId: from,
		endNodeId: to,
		endParamIndex: 0
	})
}

const inputMaps = (nodes: AlgorithmGraph['nodes']) => ({
	strings: nodes
		.filter(
			(node) =>
				node.nodeType === 'inputString' &&
				typeof node.value === 'string'
		)
		.map((node) => ({ value: node.value })),

	ints: nodes
		.filter(
			(node) =>
				node.nodeType === 'inputInt' &&
				typeof node.value === 'number' &&
				Number.isInteger(node.value)
		)
		.map((node) => ({ value: node.value })),

	doubles: nodes
		.filter(
			(node) =>
				node.nodeType === 'inputDouble' &&
				typeof node.value === 'number'
		)
		.map((node) => ({ value: node.value })),

	bools: nodes
		.filter(
			(node) =>
				node.nodeType === 'inputBoolean' &&
				typeof node.value === 'boolean'
		)
		.map((node) => ({ value: node.value }))
})

const reassignEdgeEnds = (
	edges: AlgorithmGraph['edges'],
	from: string,
	to: string
) =>
	edges.map((edge) =>
		edge.endNodeId === from ? { ...edge, endNodeId: to } : edge
	)

/**
 * Return type of content in the output node
 * @param edges
 * @param nodes
 * @param outputNodeId
 */
const getContentType = (edges: Map<string, AlgorithmEdge>, nodes: Map<string, AlgorithmNode>, outputNodeId: string) => {
	//find output nodes's edge
	const outputEdge = edges.find((edge) => edge.endNodeId === outputNodeId)
	//find result type of connected node
	const startNodeId = outputEdge?.startNodeId
	const startNode = nodes.find((node) => node.id === startNodeId)

	return startNode?.resultType
}



//TODO
export const getFreeParams = (graph: AlgorithmGraph): Map<string, AlgorithmParamWithNode[]> => {

	const { nodes, edges } = graph;

	let connected: Map<string, Set<number>> = Map<string, Set<number>>();

	for (const [, edge] of edges) {
		const existing = connected.get(edge.endNodeId) ?? Set<number>();
		connected = connected.set(edge.endNodeId, existing.add(edge.endParamIndex));
	}

	let result: Map<string, Array<AlgorithmParamWithNode>> = Map<string, Array<AlgorithmParamWithNode>>();

	for (const [key, node] of nodes) {
		const unconected: AlgorithmParamWithNode[] = node.params
			.map((x, index) => ({
				nodeId: key,
				paramIndex: index,
				param: {
					name: x.name,
					type: x.type
				}
			}))
			.filter((_, index) => !connected.get(node.id)?.has(index));

		if (unconected.length > 0) {
			result = result.set(key, unconected);
		}
	}

	return result

}

export const getFreeParamsFormatted = (graph: AlgorithmGraph): AlgorithmParam[] => {
	let result: AlgorithmParam[] = []

	const freeParams = getFreeParams(graph)

	freeParams.forEach((x) => {
		result = result.concat(x.map((x) => x.param))
	})

	return result
}

export const getOutNodes = (graph: AlgorithmGraph): AlgorithmParam[] => {
	let result: AlgorithmParam[] = []
	graph.nodes.toSeq()
		.forEach((node) => {
			if (node.nodeType === "output") {

				const connectedNode = graph.edges.toSeq().find((edge) => edge.endNodeId === node.id)
				if (connectedNode) {
					const sourceNode = graph.nodes.get(connectedNode.startNodeId)
					
					if (sourceNode?.nodeType === "subCanvas") {
						const nestedGraph = sourceNode.value as AlgorithmGraph
						const nestedOutNodes = getOutNodes(nestedGraph)
						const paramIndex = connectedNode.startParamIndex ?? 0
						if (nestedOutNodes[paramIndex]) {
							result.push({
								name: node.name,
								type: nestedOutNodes[paramIndex].type
							})
						}
					} else {
						result.push({
							name: node.name,
							type: sourceNode!.resultType
						})
					}
				}

			}
		})
	//TODO force names to be unique or add IDs to params
	result.sort((a, b) => (a.name > b.name) ? 1 : -1)

	return result
}

export const serialize = (graph: AlgorithmGraph) => {
	let edges = graph.edges

	const nodesSeq = graph.nodes.toSeq()

	let nodes = graph.nodes
	const inputs = inputMaps(graph.nodes)
	let algorithmNodes = nodes.filter((node) => node.nodeType === 'algorithm' || node.nodeType === 'customFunction')
	const outputs: string[] = []
	let customFunctions: Set<string> = Set<string>()

	nodesSeq
		.filter((node) => node.nodeType === 'customFunction')
		.forEach((node) => {
			if (node.value) {
				customFunctions = customFunctions.add(customFunctionToString(node.value as CustomFunction))
			}
		})

	nodesSeq
		.filter((node) => node.nodeType === 'inputAutomaton')
		.forEach((node) => {
			algorithmNodes = algorithmNodes.set(node.id, {
				...node,
				name: 'string::Parse',
				templateParams: ['automaton::Automaton']
			})

			let data = emptyAutomaton
			if (typeof node.value === 'object') {
				data = toAutomaton(node.value as Data)
			}

			const inputId = uuidv4()
			inputs.strings = inputs.strings.set(inputId, {
				value: serializeAutomaton(data)
			})

			edges = createEdge(inputId, node.id, edges)
		})

	nodesSeq
		.filter((node) => node.nodeType === 'inputGrammar')
		.forEach((node) => {
			algorithmNodes = algorithmNodes.set(node.id, {
				...node,
				name: 'string::Parse',
				templateParams: ['grammar::Grammar']
			})

			const inputId = uuidv4()
			inputs.strings = inputs.strings.set(inputId, {
				value: grammarToString(node.value as GrammarData)
			})

			edges = createEdge(inputId, node.id, edges)
		})

	nodesSeq
		.filter((node) => inputNodeTypesToParse.includes(node.nodeType as InputNodeTypesToParse))
		.forEach((node) => {
			algorithmNodes = algorithmNodes.set(node.id, {
				...node,
				name: 'string::Parse',
				templateParams: parsedInputType[node.nodeType as InputNodeTypesToParse].templateParams
			})

			const inputId = uuidv4()
			inputs.strings = inputs.strings.set(inputId, {
				value: node.value
			})

			edges = createEdge(inputId, node.id, edges)
		})

	nodesSeq
		.filter((node) => isOutputNode(node.nodeType))
		.forEach((node) => {
			outputs.push(node.id)
		})

	return {
		version: CURRENT_JSON_VERSION,
		customFunctions: Array.from(customFunctions),
		graph: {
			inputs: {
				bools: inputs.bools.toJS(),
				ints: inputs.ints.toJS(),
				doubles: inputs.doubles.toJS(),
				strings: inputs.strings.toJS()
			},
			algorithms: algorithmNodes
				.map(({ name, templateParams }) => ({ name, templateParams }))
				.toJS(),
			outputs,
			pipes: edges
				.valueSeq()
				.map((edge) => ({
					from: edge.startNodeId,
					to: edge.endNodeId,
					paramIndex: edge.endParamIndex
				}))
				.toArray()
		}
	}
}

interface outputWithName{
	id: string,
	name: string,
}


export const serialize2 = (graph: AlgorithmGraph) => {
	let edges = graph.edges
	const nodesSeq = graph.nodes.toSeq()

	let nodes = graph.nodes
	const inputs = inputMaps(graph.nodes)
	let algorithmNodes = nodes.filter((node) => node.nodeType === 'algorithm' || node.nodeType === 'customFunction')
	const outputs: outputWithName[] = []
	let customFunctions: Set<string> = Set<string>()

	let algorithms: Record<string, any> = {}

	nodesSeq
		.filter((node) => node.nodeType === 'subCanvas')
		.forEach((node) => {
			const subCanvasId = node.id
			const subCanvasGraph = node.value as AlgorithmGraph
			const subCanvasSerialized = serialize2(subCanvasGraph)



			const idMap: { [oldId: string]: string } = {}


			const inputTypes: Array<'strings' | 'ints' | 'doubles' | 'bools'> = ['strings', 'ints', 'doubles', 'bools']
			inputTypes.forEach((inputType) => {
				const inputValues = subCanvasSerialized.graph.inputs[inputType]
				if (inputValues && typeof inputValues === 'object') {
					Object.entries(inputValues).forEach(([oldInputId, inputValue]: any) => {
						const newInputId = uuidv4()
						inputs[inputType] = inputs[inputType].set(newInputId, inputValue)
						idMap[oldInputId] = newInputId
					})
				}
			})


			const subAlgorithms = subCanvasSerialized.graph.algorithms || {}
			Object.keys(subAlgorithms).forEach((oldNodeId) => {
				const newNodeId = uuidv4()
				idMap[oldNodeId] = newNodeId
				algorithms[newNodeId] = subAlgorithms[oldNodeId]
			})



			let subOutputs = Set(subCanvasSerialized.graph.outputs)
			let nodesGoingOut: { [outputNodeId: string]: string } = {}

			subCanvasSerialized.graph.pipes.forEach((pipe: any) => {
				const mappedFrom = idMap[pipe.from] ?? pipe.from
				if (subOutputs.has(pipe.to)) {
					nodesGoingOut[pipe.to] = mappedFrom
				}
				else {
					const mappedTo = idMap[pipe.to] ?? pipe.to
					const edgeId = uuidv4()
					edges = edges.set(edgeId, {
						id: edgeId,
						startNodeId: mappedFrom,
						endNodeId: mappedTo,
						endParamIndex: pipe.paramIndex
					})
				}
			})



			const freeParams = getFreeParams(subCanvasGraph)
			let paramIndex = 0
			const paramRouting: { [paramIndex: number]: { nodeId: string; paramIndex: number } } = {}
			for (const [nodeId, paramsList] of freeParams) {
				const mappedNodeId = idMap[nodeId] ?? nodeId
				for (const freeParam of paramsList) {
					paramRouting[paramIndex] = { nodeId: mappedNodeId, paramIndex: freeParam.paramIndex }
					paramIndex++
				}
			}



			edges = edges.map((edge) => {
				if (edge.endNodeId === subCanvasId) {
					const route = paramRouting[edge.endParamIndex]
					if (route) {
						return {
							...edge,
							endNodeId: route.nodeId,
							endParamIndex: route.paramIndex
						}
					}
				}
				else if (edge.startNodeId === subCanvasId) {
					const outputNodeId = subCanvasSerialized.graph.outputs[edge.startParamIndex!]
					const mappedNodeId = nodesGoingOut[outputNodeId]
					if (mappedNodeId) {
						return {
							...edge,
							startNodeId: mappedNodeId
						}
					}
				}
				return edge
			})

		})


	edges = edges.filter((edge) => {
		const sourceNode = nodes.get(edge.startNodeId)
		const targetNode = nodes.get(edge.endNodeId)
		return !(sourceNode?.nodeType === 'subCanvas' || targetNode?.nodeType === 'subCanvas')
	})


	nodesSeq
		.filter((node) => node.nodeType === 'customFunction')
		.forEach((node) => {
			if (node.value) {
				customFunctions = customFunctions.add(customFunctionToString(node.value as CustomFunction))
			}
		})

	nodesSeq
		.filter((node) => node.nodeType === 'inputAutomaton')
		.forEach((node) => {
			algorithmNodes = algorithmNodes.set(node.id, {
				...node,
				name: 'string::Parse',
				templateParams: ['automaton::Automaton']
			})

			let data = emptyAutomaton
			if (typeof node.value === 'object') {
				data = toAutomaton(node.value as Data)
			}

			const inputId = uuidv4()
			inputs.strings = inputs.strings.set(inputId, {
				value: serializeAutomaton(data)
			})

			edges = createEdge(inputId, node.id, edges)
		})

	nodesSeq
		.filter((node) => node.nodeType === 'inputGrammar')
		.forEach((node) => {
			algorithmNodes = algorithmNodes.set(node.id, {
				...node,
				name: 'string::Parse',
				templateParams: ['grammar::Grammar']
			})

			const inputId = uuidv4()
			inputs.strings = inputs.strings.set(inputId, {
				value: grammarToString(node.value as GrammarData)
			})

			edges = createEdge(inputId, node.id, edges)
		})

	nodesSeq
		.filter((node) => inputNodeTypesToParse.includes(node.nodeType as InputNodeTypesToParse))
		.forEach((node) => {
			algorithmNodes = algorithmNodes.set(node.id, {
				...node,
				name: 'string::Parse',
				templateParams: parsedInputType[node.nodeType as InputNodeTypesToParse].templateParams
			})

			const inputId = uuidv4()
			inputs.strings = inputs.strings.set(inputId, {
				value: node.value
			})

			edges = createEdge(inputId, node.id, edges)
		})

	nodesSeq
		.filter((node) => isOutputNode(node.nodeType))
		.forEach((node) => {
			outputs.push({id: node.id, name: node.name})
		})

	outputs.sort((a, b) => (a.name > b.name) ? 1 : -1)

	algorithms = Object.assign(algorithms, algorithmNodes
		.map(({ name, templateParams }) => ({ name, templateParams }))
		.toJS())

	return {
		version: CURRENT_JSON_VERSION,
		customFunctions: Array.from(customFunctions),
		graph: {
			inputs: {
				bools: inputs.bools.toJS(),
				ints: inputs.ints.toJS(),
				doubles: inputs.doubles.toJS(),
				strings: inputs.strings.toJS()
			},
			algorithms: algorithms,
			outputs: outputs.map(x => x.id),
			pipes: edges
				.valueSeq()
				.map((edge) => ({
					from: edge.startNodeId,
					to: edge.endNodeId,
					paramIndex: edge.endParamIndex
				}))
				.toArray()
		}
	}
}
