import { reduce, compose, lensPath, merge, set, assoc, map } from 'ramda'

import Data, { StateMap } from '../../interfaces/Data'
import TGraph, {
	Vertex as TVertex,
	VertexMap as TVertexMap,
	Edge
} from '../../interfaces/Graph'
import Position from '../../interfaces/Position'
import State from '../../interfaces/State'
import {
	toGraph,
	assocVertex,
	assocVertices,
	getVertices,
	VertexReducer as TVertexReducer,
	EdgeReducer as TEdgeReducer
} from '../graph'
import * as PositionOp from '../position'
import { getTextSize } from '../textSize'
import lensProp from 'ramda/es/lensProp'

const WIDTH = document.documentElement.clientWidth * 0.5
const HEIGHT = document.documentElement.clientHeight * 0.5

interface Vertex extends TVertex {
	displacement: Position
}

type VertexMap = TVertexMap<Vertex>
type Graph = TGraph<Vertex, Edge>
type VertexReducer<T> = TVertexReducer<T, Vertex>
type EdgeReducer<T> = TEdgeReducer<T, Edge>

const posLens = (id: string) => lensPath([id, 'position'])
const disLens = (id: string) => lensPath([id, 'displacement'])

const getArea = (): number => WIDTH * HEIGHT
const fk = (area: number, verticeCount: number): number =>
	Math.sqrt(verticeCount === 0 ? 0 : area / verticeCount)
const fr = (x: number, k: number): number => (x === 0 ? 0 : Math.pow(k, 2) / x)
const fa = (x: number, k: number): number => (k === 0 ? 0 : Math.pow(x, 2) / k)

const repulse = (diff: Position, dist: number, k: number): Position =>
	PositionOp.multiplyByX(PositionOp.divideByX(diff, dist), fr(dist, k))
const attract = (diff: Position, dist: number, k: number): Position =>
	PositionOp.multiplyByX(PositionOp.divideByX(diff, dist), fa(dist, k))
const displace = (disp: Position, temp: number): Position =>
	PositionOp.multiply(
		PositionOp.divide(disp, PositionOp.absolute(disp)),
		PositionOp.min(PositionOp.absolute(disp), temp)
	)
const cool = (x: number): number => x * 0.9

type VertexSetterFn<T> = (
	v: Vertex,
	value: T
) => (vertices: VertexMap) => VertexMap
const setPosition: VertexSetterFn<Position> = (v, position) => vertices =>
	set(posLens(v.id), position, vertices)
const setDisplacement: VertexSetterFn<Position> = (v, displace) => vertices =>
	set(disLens(v.id), displace, vertices)

const setRandomPosition = assoc(
	'position',
	PositionOp.random({ x: WIDTH, y: HEIGHT })
)

const repulseFromOthers = (k: number, position: Position) => (
	acc: Position,
	curr: Position
): Position => {
	const difference = PositionOp.substract(position, curr)
	const distance = PositionOp.distance(difference)
	return PositionOp.add(acc, repulse(difference, distance, k))
}

type RepulseFn = (
	k: number
) => (vertices: Vertex[]) => (vertex: Vertex) => Vertex
const calculateRepulsiveForces: RepulseFn = k => vertices => vertex =>
	assoc(
		'displacement',
		vertices
			.filter(v => v.id !== vertex.id)
			.map(v => v.position)
			.reduce<Position>(repulseFromOthers(k, vertex.position), {
				x: 0,
				y: 0
			}),
		vertex
	)

type AttractFn = (k: number) => EdgeReducer<Vertex[]>
const calculateAttractingForces: AttractFn = k => (acc, curr) => {
	const from = acc.find(v => v.id === curr.from)
	const to = acc.find(v => v.id === curr.to)

	if (!from || !to) return acc

	const difference = PositionOp.substract(from.position, to.position)
	const distance = PositionOp.distance(difference)
	const attraction = attract(difference, distance, k)

	return acc
	// return compose(
	// 	setDisplacement(
	// 		from,
	// 		PositionOp.substract(from.displacement, attraction)
	// 	),
	// 	setDisplacement(to, PositionOp.add(to.displacement, attraction))
	// )(acc)
}

const limitDisplacement: (
	temperature: number
) => VertexReducer<VertexMap> = temperature => (acc, curr) =>
	setPosition(
		curr,
		PositionOp.add(curr.position, displace(curr.displacement, temperature))
	)(acc)

const toData = (data: Data, graph: Graph): Data => ({
	...data,
	states: getVertices(graph).reduce<StateMap>(
		(acc, curr) => ({
			...acc,
			[curr.id]: {
				id: curr.id,
				name: curr.name,
				position: curr.position,
				size: getTextSize(curr.name) / 2
			} as State
		}),
		{} as StateMap
	)
})

export default function position(data: Data) {
	let graph = toGraph<Vertex, Edge>(data)
	const k = fk(getArea(), Object.keys(graph.vertices).length)

	let vertices = Object.values(graph.vertices)
	vertices = map(setRandomPosition, vertices)
	console.log(vertices)

	let temperature = WIDTH / 10
	for (let i = 0; i < 50; i++) {
		vertices = map(calculateRepulsiveForces(k)(vertices), vertices)
		vertices = reduce(calculateAttractingForces(k), vertices, graph.edges)
		// vertices = reduce(
		// 	limitDisplacement(k),
		// 	vertices,
		// 	Object.values(vertices)
		// )

		temperature = cool(temperature)
	}

	// graph.vertices = vertices
	return toData(data, graph)
}
