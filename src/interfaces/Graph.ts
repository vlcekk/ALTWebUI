import { assoc } from 'ramda'

import Data from './Data'
import Map from './Map'
import Position, { toPosition } from './Position'
import State from './State'
import Transition from './Transition'

export interface Vertex {
	id: string
	name: string
	position: Position
}

export interface Edge {
	id: string
	from: string
	to: string
	name: string
}

export type VertexMap<V extends Vertex> = Map<V>
export default interface Graph<V extends Vertex, E extends Edge> {
	vertices: VertexMap<V>
	edges: E[]
}

// HELPERS

export const createVertex = <V extends Vertex>(data: Partial<V>): V => {
	const defaults: Partial<Vertex> = {
		name: '',
		position: { x: 0, y: 0 }
	}

	return Object.assign({}, defaults, data) as V
}

export const updateVertex = <V extends Vertex>(data: Partial<V>) => (
	vertex: V
): V => ({
	...vertex,
	...data
})

export const toMap = <T extends { id: string }>(arr: T[]) =>
	arr.reduce<Map<T>>((acc, curr) => ({ ...acc, [curr.id]: curr }), {})
export const toArray = <T extends { id: string }>(map: Map<T>) =>
	Object.values(map)
export const mapMap = <T extends { id: string }>(
	fn: (a: T) => T,
	map: Map<T>
) =>
	toArray(map).reduce<Map<T>>(
		(acc, curr) => ({ ...acc, [curr.id]: fn(curr) }),
		{}
	)

const reduceStates = <V extends Vertex>(
	acc: VertexMap<V>,
	curr: State
): VertexMap<V> => ({
	...acc,
	[curr.id]: {
		id: curr.id,
		name: curr.name,
		position: curr.position
	} as V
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
