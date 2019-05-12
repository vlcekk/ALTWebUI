import uuid from 'uuid'

import { getTextSize } from '../utils/textSize'
import Data from './Data'
import Map from './Map'
import Position from './Position'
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

export const createElement = <T>(defaults: T) => (data: Partial<T>): T => ({
	...defaults,
	...data
})
export const updateElement = <T>(data: Partial<T>) => (el: T): T => ({
	...el,
	...data
})

export const baseVertex = createElement<Vertex>({
	id: uuid.v4(),
	name: 'tempV',
	position: { x: undefined, y: undefined } as any
})({})
export const baseEdge = createElement<Edge>({
	id: uuid.v4(),
	name: 'tempE',
	from: '',
	to: ''
})({})

export const setEdges = <
	E extends Edge,
	G extends Graph<V, E>,
	V extends Vertex
>(
	edges: E[]
) => (graph: G): G => ({
	...graph,
	edges
})

export const toMap = <T extends { id: string }>(arr: T[]) =>
	arr.reduce<Map<T>>((acc, curr) => ({ ...acc, [curr.id]: curr }), {})
export const toArray = <T extends { id: string }>(map: Map<T>) =>
	Object.values(map)
export const mapMap = <T extends { id: string }>(fn: (a: T) => T) => (
	map: Map<T>
) =>
	toArray(map).reduce<Map<T>>(
		(acc, curr) => ({ ...acc, [curr.id]: fn(curr) }),
		{}
	)

const reduceStates = <V extends Vertex>(defaultV: V) => (
	acc: VertexMap<V>,
	curr: State
): VertexMap<V> => ({
	...acc,
	[curr.id]: {
		...defaultV,
		...{
			id: curr.id,
			name: curr.name,
			position: { x: undefined, y: undefined }
		}
	}
})

const mapTransitions = <E extends Edge>(defaultE: E) => (t: Transition): E =>
	({
		...defaultE,
		id: t.id,
		from: t.startState,
		to: t.endState,
		name: t.name
	} as E)

export const toGraph = <V extends Vertex, E extends Edge>(
	defaultV: V,
	defaultE: E
) => (data: Data): Graph<V, E> => ({
	vertices: Object.values(data.states).reduce(reduceStates(defaultV), {}),
	edges: Object.values(data.transitions).map<E>(mapTransitions(defaultE))
})

export const toData = <V extends Vertex, E extends Edge>(
	data: Data,
	graph: Graph<V, E>
): Data => ({
	...data,
	states: Object.values(graph.vertices).reduce<Map<State>>(
		(acc, curr) =>
			data.states[curr.id]
				? {
						...acc,
						[curr.id]: {
							...data.states[curr.id],
							position: curr.position,
							size: getTextSize(curr.name)
						} as State
				  }
				: acc,
		{} as Map<State>
	)
})

export type EdgeReducer<T, E extends Edge> = (acc: T, curr: E) => T
export type VertexReducer<T, V extends Vertex> = (acc: T, curr: V) => T
