import uuid from 'uuid'

import Data, { StateMap } from '../../interfaces/Data'
import Graph, { Edge, Vertex, VertexMap } from '../../interfaces/Graph'
import Position from '../../interfaces/Position'
import { toGraph } from '../graph'
import { getTextSize } from '../textSize'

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

function getDFS(graph: Graph, vertex: Vertex): Graph {
	if (vertex.isMarked) return graph
	graph.vertices[vertex.id].isMarked = true

	const outEdges = graph.edges.filter(e => e.from === vertex.id)
	const newGraph = outEdges.reduce<Graph>(
		(acc, curr) =>
			acc.vertices[curr.to].isMarked
				? setEdgeMakesCycle(graph, curr)
				: getDFS(acc, graph.vertices[curr.to]),
		graph
	)
	newGraph.vertices[vertex.id].isMarked = false
	return newGraph
}

function dfsMarkEdges(graph: Graph) {
	graph = Object.values(graph.vertices).reduce<Graph>(
		(acc, curr) => getDFS(acc, acc.vertices[curr.id]),
		graph
	)
	graph.edges = graph.edges.reduce<Edge[]>(
		(acc, curr) => (curr.makesCycle ? acc : [...acc, curr]),
		[]
	)
	return graph
}

function getInitialStates(edges: Edge[], vertices: string[]) {
	const fromStates = edges.map(e => e.to)
	return vertices.filter(v => !fromStates.includes(v))
}

function topologicalSort(graph: Graph): Graph {
	let edges = graph.edges
	let vertices = Object.keys(graph.vertices)
	let initial = getInitialStates(edges, vertices)
	console.log(initial.map(v => graph.vertices[v].name))
	let layer = 0

	while (initial.length > 0) {
		for (const v of initial) {
			if (graph.vertices[v] === undefined) continue
			graph.vertices[v].layer = layer
		}

		vertices = vertices.filter(v => !initial.includes(v))
		edges = edges.filter(e => !initial.includes(e.from))
		initial = getInitialStates(edges, vertices)
		layer++
	}

	return graph
}

function removeSpanningEdges(graph: Graph): Graph {
	graph.edges = graph.edges.reduce<Edge[]>((acc, curr) => {
		const fromState = graph.vertices[curr.from]
		const toState = graph.vertices[curr.to]

		if (!fromState || !fromState.layer || !toState || !toState.layer)
			return acc

		const layerDiff = Math.abs(toState.layer - fromState.layer)
		if (layerDiff > 1) {
			let tempEdges: Edge[] = []
			let tempVertices: Vertex[] = [fromState, toState]
			for (const i of Array.from(Array(layerDiff).keys())) {
				if (i !== layerDiff - 1) {
					const layer = fromState.layer + i + 1
					tempVertices = [
						...tempVertices.slice(0, tempVertices.length - 1),
						{
							id: uuid.v4(),
							isTemp: true,
							isMarked: false,
							layer: layer
						},
						tempVertices[tempVertices.length - 1]
					]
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

function removeCycles(graph: Graph): Graph {
	return dfsMarkEdges(graph)
}
function assignLayers(graph: Graph): Graph {
	const sorted = topologicalSort(graph)
	return sorted
}
function orderVertices(graph: Graph): Graph {
	return removeSpanningEdges(graph)
}
function assignPosition(graph: Graph, data: Data): Data {
	const cursors: Position[] = []
	return {
		...data,
		states: Object.values(graph.vertices)
			.sort((a, b) =>
				a.layer !== undefined && b.layer !== undefined
					? a.layer - b.layer
					: 0
			)
			.reduce<StateMap>((acc, curr) => {
				const state = data.states[curr.id]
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

	graph = removeCycles(graph)
	graph = assignLayers(graph)
	graph = orderVertices(graph)
	const positionedData = assignPosition(graph, data)

	return positionedData
}
