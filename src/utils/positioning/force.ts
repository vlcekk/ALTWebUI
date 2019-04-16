import { reduce, compose, assocPath } from 'ramda'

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

const WIDTH = document.documentElement.clientWidth * 0.5
const HEIGHT = document.documentElement.clientHeight * 0.5

interface Vertex extends TVertex {
	displacement: Position
}

type VertexMap = TVertexMap<Vertex>
type Graph = TGraph<Vertex, Edge>
type VertexReducer<T> = TVertexReducer<T, Vertex>
type EdgeReducer<T> = TEdgeReducer<T, Edge>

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

const setPosition = (v: Vertex, position: Position) =>
	assocPath<Position, VertexMap>([v.id, 'position'], position)
const setDisplacement = (v: Vertex, displacement: Position) =>
	assocPath<Position, VertexMap>([v.id, 'displacement'], displacement)

const setRandomPosition: VertexReducer<VertexMap> = (acc, curr) =>
	setPosition(curr, PositionOp.random({ x: WIDTH, y: HEIGHT }))(acc)

const repulseFromOthers = (k: number, position: Position) => (
	acc: Position,
	curr: Position
): Position => {
	const difference = PositionOp.substract(position, curr)
	const distance = PositionOp.distance(difference)
	return PositionOp.add(acc, repulse(difference, distance, k))
}

const calculateRepulsiveForces: (
	k: number,
	others: Vertex[]
) => VertexReducer<VertexMap> = (k, others) => (acc, curr) =>
	setDisplacement(
		curr,
		others
			.filter(v => v.id !== curr.id)
			.map(v => v.position)
			.reduce<Position>(repulseFromOthers(k, curr.position), {
				x: 0,
				y: 0
			})
	)(acc)

const calculateAttractingForces: (k: number) => EdgeReducer<VertexMap> = k => (
	acc,
	curr
) => {
	const from = acc[curr.from]
	const to = acc[curr.to]

	const difference = PositionOp.substract(from.position, to.position)
	const distance = PositionOp.distance(difference)
	const attraction = attract(difference, distance, k)

	return compose(
		setDisplacement(
			from,
			PositionOp.substract(from.displacement, attraction)
		),
		setDisplacement(to, PositionOp.add(to.displacement, attraction))
	)(acc)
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
	graph = compose<Graph, Vertex[], VertexMap, Graph>(
		assocVertices(graph),
		reduce<Vertex, VertexMap>(setRandomPosition, {}),
		getVertices
	)(graph)

	const k = fk(getArea(), Object.keys(graph.vertices).length)

	let temperature = WIDTH / 10
	for (let i = 0; i < 50; i++) {
		graph = compose<Graph, Vertex[], VertexMap, Graph>(
			assocVertices(graph),
			reduce<Vertex, VertexMap>(
				calculateRepulsiveForces(k, getVertices(graph)),
				{}
			),
			getVertices
		)(graph)

		graph = compose<Edge[], VertexMap, Graph>(
			assocVertices(graph),
			reduce<Edge, VertexMap>(
				calculateAttractingForces(k),
				graph.vertices
			)
		)(graph.edges)

		graph = compose<Graph, Vertex[], VertexMap, Graph>(
			assocVertices(graph),
			reduce<Vertex, VertexMap>(limitDisplacement(k), {}),
			getVertices
		)(graph)

		temperature = cool(temperature)
	}

	return toData(data, graph)
}
