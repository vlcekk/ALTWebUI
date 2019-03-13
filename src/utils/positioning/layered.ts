import uuid from 'uuid'

import Data from '../../interfaces/Data'
import Graph, { Edge, Vertex } from '../../interfaces/Graph'
import { toGraph } from '../graph'

function getInitialStates(edges: Edge[], vertices: string[]) {
	const fromStates = edges.map(e => e.to)
	return vertices.filter(v => !fromStates.includes(v))
}

function topologicalSort(graph: Graph): Graph {
	let edges = graph.edges
	let vertices = Object.keys(graph.vertices)
	let initial = getInitialStates(edges, vertices)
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

		const layerDiff = toState.layer - fromState.layer
		if (layerDiff > 1) {
			let tempEdges: Edge[] = []
			for (const i of Array.from(Array(layerDiff).keys())) {
				const layer = fromState.layer + i
				const fromTemp: Vertex =
					i === 0
						? fromState
						: {
								id: uuid.v4(),
								isTemp: true,
								layer: layer
						  }
				const toTemp: Vertex =
					i === layerDiff - 1
						? toState
						: {
								id: uuid.v4(),
								isTemp: true,
								layer: layer + 1
						  }

				//FIXME: Create only once

				tempEdges = [
					...tempEdges,
					{
						id: uuid.v4(),
						from: fromTemp.id,
						to: toTemp.id
					}
				]
			}
			return [...acc, ...tempEdges]
		} else {
			return [...acc, curr]
		}
	}, [])

	return graph
}

function removeCycles(graph: Graph): Graph {
	return graph
}
function assignLayers(graph: Graph): Graph {
	const sorted = topologicalSort(graph)
	return sorted
}
function orderVertices(graph: Graph): Graph {
	return removeSpanningEdges(graph)
}
function assignPosition(graph: Graph): Graph {
	return graph
}

export default function position(data: Data) {
	let graph = toGraph(data)

	graph = removeCycles(graph)
	graph = assignLayers(graph)
	graph = orderVertices(graph)

	console.log(graph)

	return graph
}
