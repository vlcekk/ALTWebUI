import { assoc, reduce } from 'ramda'

import Data from '../interfaces/Data'
import State from '../interfaces/State'
import Transition from '../interfaces/Transition'
import Graph, { Vertex, VertexMap, Edge } from '../interfaces/Graph'

export const createVertex = <V extends Vertex>(data: Partial<V>): V => {
	const defaults: Partial<Vertex> = {
		name: '',
		position: { x: 0, y: 0 }
	}

	return Object.assign({}, defaults, data) as V
}

const reduceStates = <V extends Vertex>(
	acc: VertexMap<V>,
	curr: State
): VertexMap<V> => ({
	...acc,
	[curr.id]: createVertex<V>({
		id: curr.id,
		name: curr.name,
		position: curr.position
	} as V)
})

const mapTransitions = <E extends Edge>(t: Transition): E =>
	({
		id: t.id,
		from: t.startState,
		to: t.endState,
		name: t.name
	} as E)

export const toGraph = <V extends Vertex, E extends Edge>(
	data: Data
): Graph<V, E> => ({
	vertices: Object.values(data.states).reduce(reduceStates, {}),
	edges: Object.values(data.transitions).map<E>(mapTransitions)
})

export const getVertices = <
	G extends Graph<V, E>,
	V extends Vertex,
	E extends Edge
>(
	graph: G
): V[] => Object.values(graph.vertices)

export const assocEdges = <
	G extends Graph<V, E>,
	V extends Vertex,
	E extends Edge
>(
	graph: G
) => (edges: E[]): G => assoc('edges', edges, graph)
export const assocVertices = <
	G extends Graph<V, E>,
	V extends Vertex,
	E extends Edge
>(
	graph: G
) => (vertices: VertexMap<V>): G => assoc('vertices', vertices, graph)
export const assocVertex = <V extends Vertex>(vertex: V) => (
	vertices: VertexMap<V>
): VertexMap<V> => assoc(vertex.id, vertex, vertices)

export type EdgeReducer<T, E extends Edge> = (acc: T, curr: E) => T
export type VertexReducer<T, V extends Vertex> = (acc: T, curr: V) => T

// export const reduceEdges = <
// 	G extends Graph<V, E>,
// 	V extends Vertex,
// 	E extends Edge
// >(
// 	fn: EdgeReducer<E[], E>
// ) => (graph: G): E[] =>
// 	reduce<E, E[]>(fn, [], graph.edges))

// export const reduceVertices = <
// 	G extends Graph<V, E>,
// 	V extends Vertex,
// 	E extends Edge
// >(
// 	fn: VertexReducer<V>
// ) => (graph: G): G =>
// 	assoc(
// 		'vertices',
// 		reduce<V, VertexMap<V>>(fn, {}, Object.values(graph.vertices)),
// 		graph
// 	)

// export const toVertices = (layers: Layers) =>
// 	layers.reduce<string[]>((acc, curr) => [...acc, ...curr], [])
