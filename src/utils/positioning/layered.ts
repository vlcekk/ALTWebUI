import uuid from 'uuid'

import Data, { StateMap } from '../../interfaces/Data'
import Graph, { Edge, Vertex, VertexMap } from '../../interfaces/Graph'
import Position from '../../interfaces/Position'
import { toGraph } from '../graph'
import { getTextSize } from '../textSize'

const medianSort = (a: Vertex, b: Vertex) =>
	a.medianCrossing !== undefined && b.medianCrossing !== undefined
		? a.medianCrossing - b.medianCrossing
		: 0

function setEdgeMakesCycle(graph: Graph, edge: Edge): Graph {
	graph.edges = graph.edges.reduce<Edge[]>(
		(acc, curr) => [
			...acc,
			curr.id === edge.id
				? {
						...curr,
						makesCycle: true
				  }
				: curr
		],
		[]
	)
	return graph
}

function dfsMarkEdges(graph: Graph, vertex: Vertex): Graph {
	if (vertex.isMarked) return graph
	graph.vertices[vertex.id].isMarked = true

	const outEdges = graph.edges.filter(e => e.from === vertex.id)
	const newGraph = outEdges.reduce<Graph>(
		(acc, curr) =>
			acc.vertices[curr.to].isMarked
				? setEdgeMakesCycle(graph, curr)
				: dfsMarkEdges(acc, graph.vertices[curr.to]),
		graph
	)
	newGraph.vertices[vertex.id].isMarked = false
	return newGraph
}

function getInitialStates(edges: Edge[], vertices: string[]) {
	const fromStates = edges.map(e => e.to)
	return vertices.filter(v => !fromStates.includes(v))
}

function topologicalSort(graph: Graph): Graph {
	let edges = graph.edges.reduce<Edge[]>(
		(acc, curr) => (curr.makesCycle ? acc : [...acc, curr]),
		[]
	)
	let vertices = Object.keys(graph.vertices)
	let initial = getInitialStates(edges, vertices)
	let layerIndex = 0

	while (initial.length > 0) {
		for (const v of initial) {
			if (graph.vertices[v] === undefined) continue
			const layer = graph.layers[layerIndex] || []
			graph.layers[layerIndex] = [...layer, v]
			graph.vertices[v].layer = layerIndex
		}

		vertices = vertices.filter(v => !initial.includes(v))
		edges = edges.filter(e => !initial.includes(e.from))
		initial = getInitialStates(edges, vertices)
		layerIndex++
	}

	return graph
}

function removeSpanningEdges(graph: Graph): Graph {
	graph.edges = graph.edges.reduce<Edge[]>((acc, curr) => {
		const fromState = graph.vertices[curr.from]
		const toState = graph.vertices[curr.to]

		if (
			!fromState ||
			fromState.layer === undefined ||
			!toState ||
			toState.layer === undefined
		)
			return acc

		const layerDiff = Math.abs(toState.layer - fromState.layer)
		if (layerDiff > 1) {
			let tempEdges: Edge[] = []
			let tempVertices: Vertex[] = [fromState, toState]
			for (const i of Array.from(Array(layerDiff).keys())) {
				if (i !== layerDiff - 1) {
					const id = uuid.v4()
					const layer = fromState.layer + i + 1
					tempVertices = [
						...tempVertices.slice(0, tempVertices.length - 1),
						{
							id,
							isTemp: true,
							isMarked: false,
							layer: layer,
							medianCrossing: 0
						},
						tempVertices[tempVertices.length - 1]
					]
					graph.layers[layer] = [...graph.layers[layer], id]
				}

				const fromTemp = tempVertices[i]
				const toTemp = tempVertices[i + 1]

				tempEdges = [
					...tempEdges,
					{
						id: uuid.v4(),
						from: fromTemp.id,
						to: toTemp.id,
						makesCycle: false
					}
				]
			}
			graph.vertices = {
				...graph.vertices,
				...tempVertices.reduce<VertexMap>(
					(acc, curr) => ({ ...acc, [curr.id]: curr }),
					{}
				)
			}
			return [...acc, ...tempEdges]
		} else {
			return [...acc, curr]
		}
	}, [])

	return graph
}

function getLayers(graph: Graph): Vertex[][] {
	return Object.values(graph.vertices).reduce<Vertex[][]>((acc, curr) => {
		if (curr.layer === undefined) return acc
		const currLayer = acc[curr.layer] || []
		acc[curr.layer] = [...currLayer, curr]
		return acc
	}, [])
}

interface MedianMap {
	[key: string]: number
}
function assignMedian(graph: Graph): Graph {
	const medians = graph.layers.map((layer, i) =>
		i === 0
			? layer.reduce<MedianMap>(
					(acc, curr, id) => ({ ...acc, [curr]: id }),
					{}
			  )
			: layer.reduce<MedianMap>((acc, curr, id) => {
					const fromMedians = graph.edges
						.filter(e => e.to === curr)
						.map(e => graph.vertices[e.from])
						.filter(v => v.layer === i - 1)
						.map(v => graph.layers[i - 1].indexOf(v.id))
						.sort((a, b) => a - b)
					const length = fromMedians.length
					const median = Math.floor((length + 1) / 2)
					const medianValue =
						length === 0 ? 0 : fromMedians[median - 1]
					return { ...acc, [curr]: medianValue }
			  }, {})
	)
	graph.layers = graph.layers.map((layer, i) =>
		layer.sort((a, b) => medians[i][a] - medians[i][b])
	)
	return graph
}

function transposeLayer(graph: Graph): Graph {
	const layers = getLayers(graph)
	graph = layers.reduce<Graph>(
		(acc, curr, i) =>
			i === 0
				? curr.reduce<Graph>((acc, curr, i) => {
						acc.vertices[curr.id].medianCrossing = i
						return acc
				  }, acc)
				: curr.reduce<Graph>((acc, curr) => {
						const fromStates = acc.edges
							.filter(e => e.to === curr.id)
							.map(e => acc.vertices[e.from])
							.filter(s => s.layer === curr.layer - 1)
							.sort(medianSort)
						const median =
							fromStates.length === 0
								? 0
								: fromStates[
										Math.floor(
											(fromStates.length + 1) / 2
										) - 1
								  ].medianCrossing
						acc.vertices[curr.id].medianCrossing = median
						return acc
				  }, acc),
		graph
	)
	return graph
}

function markCycles(graph: Graph): Graph {
	graph = Object.values(graph.vertices).reduce<Graph>(
		(acc, curr) => dfsMarkEdges(acc, acc.vertices[curr.id]),
		graph
	)
	return graph
}
function assignLayers(graph: Graph): Graph {
	const sorted = topologicalSort(graph)
	return sorted
}
function orderVertices(graph: Graph): Graph {
	graph = removeSpanningEdges(graph)
	graph = assignMedian(graph)
	// graph = transposeLayer(graph)
	return graph
}
function assignPosition(graph: Graph, data: Data): Data {
	const cursors: Position[] = []
	return {
		...data,
		states: graph.layers
			.map(layer => layer.map(id => graph.vertices[id]))
			.reduce((acc, curr) => [...acc, ...curr], [])
			.reduce<StateMap>((acc, curr) => {
				let state = data.states[curr.id]
				if (!state) return acc
				const size = getTextSize(state.name) + 80
				const layer = curr.layer || 0

				let position = cursors[layer]
				if (!position) {
					const previousLayer = cursors[layer - 1]
					position = {
						x: size + 40,
						y: size + (previousLayer ? previousLayer.y : 0)
					}
				} else {
					position = { x: position.x + size, y: position.y }
				}
				cursors[layer] = position

				return {
					...acc,
					[curr.id]: {
						...state,
						position
					}
				}
			}, {})
	}
}

export default function position(data: Data) {
	let graph = toGraph(data)

	graph = markCycles(graph)
	graph = assignLayers(graph)
	graph = orderVertices(graph)
	const positionedData = assignPosition(graph, data)

	return positionedData
}
