import uuid from 'uuid'

import Data, { StateMap } from '../../interfaces/Data'
import Graph, { Edge, Vertex, VertexMap, Layer } from '../../interfaces/Graph'
import Position from '../../interfaces/Position'
import State from '../../interfaces/State'
import { toGraph } from '../graph'
import { getTextSize } from '../textSize'

const WIDTH = document.documentElement.clientWidth * 0.5
const HEIGHT = document.documentElement.clientHeight * 0.5

type PosistionOperator = (a: Position, b: Position) => Position
const posAdd: PosistionOperator = (a, b) => ({
	x: a.x + b.x,
	y: a.y + b.y
})
const posSub: PosistionOperator = (a, b) => ({
	x: a.x - b.x,
	y: a.y - b.y
})
const posMul: PosistionOperator = (a, b) => ({
	x: a.x * b.x,
	y: a.y * b.y
})
const posMulN = (a: Position, b: number): Position => ({
	x: a.x * b,
	y: a.y * b
})
const posDiv: PosistionOperator = (a, b) => ({
	x: b.x === 0 ? 0 : a.x / b.x,
	y: b.y === 0 ? 0 : a.y / b.y
})
const posDivN = (a: Position, b: number): Position => ({
	x: b === 0 ? 0 : a.x / b,
	y: b === 0 ? 0 : a.y / b
})
const posPow = (a: Position, pow: number): Position => ({
	x: Math.pow(a.x, pow),
	y: Math.pow(a.y, pow)
})
const posSqr = (a: Position): Position => ({
	x: Math.sqrt(a.x),
	y: Math.sqrt(a.y)
})
const posAbs = (a: Position): Position => ({
	x: Math.abs(a.x),
	y: Math.abs(a.y)
})
const posMin = (a: Position, x: number): Position => ({
	x: Math.min(a.x, x),
	y: Math.min(a.y, x)
})
const posDis = (a: Position): number =>
	Math.sqrt(Math.pow(a.x, 2) + Math.pow(a.y, 2))
const posToBounds = (a: Position): Position => ({
	x: Math.min(WIDTH - WIDTH * 0.1, Math.max(0 + WIDTH * 0.1, a.x)),
	y: Math.min(HEIGHT - WIDTH * 0.1, Math.max(0 + WIDTH * 0.1, a.y))
})
const vectorBetween = posSub

function getArea(): number {
	return WIDTH * HEIGHT
}

function fk(area: number, verticeCount: number): number {
	return Math.sqrt(verticeCount === 0 ? 0 : area / verticeCount)
}

function fr(x: number, k: number): number {
	return x === 0 ? 0 : Math.pow(k, 2) / x
}

function fa(x: number, k: number): number {
	return k === 0 ? 0 : Math.pow(x, 2) / k
}

function randomPosition(): Position {
	return {
		x: Math.random() * WIDTH + WIDTH / 2,
		y: Math.random() * HEIGHT + HEIGHT / 2
	}
}

function randomlyPosition(graph: Graph): Graph {
	graph.vertices = Object.values(graph.vertices).reduce(
		(acc, curr) => ({
			...acc,
			[curr.id]: {
				...curr,
				position: randomPosition()
			}
		}),
		{} as VertexMap
	)
	return graph
}

function calculateRepulsiveForces(graph: Graph): Graph {
	const k = fk(getArea(), Object.keys(graph.vertices).length)

	graph.vertices = Object.values(graph.vertices).reduce(
		(acc, curr) => {
			const positions = Object.values(graph.vertices)
				.filter(v => v.id !== curr.id)
				.map(v => v.position)

			const displacement = positions.reduce(
				(dis, pos) => {
					const difference = vectorBetween(curr.position, pos)
					const distance = posDis(difference)
					return posAdd(
						dis,
						posMulN(posDivN(difference, distance), fr(distance, k))
					)
				},
				{ x: 0, y: 0 } as Position
			)

			return {
				...acc,
				[curr.id]: {
					...curr,
					displacement
				}
			}
		},
		{} as VertexMap
	)
	return graph
}

function calculateAttractingForces(graph: Graph): Graph {
	const k = fk(getArea(), Object.keys(graph.vertices).length)

	graph = graph.edges.reduce((acc, curr) => {
		const fromPos = acc.vertices[curr.from].position
		const toPos = acc.vertices[curr.to].position

		const difference = vectorBetween(fromPos, toPos)
		const distance = posDis(difference)
		acc.vertices[curr.from].displacement = posSub(
			acc.vertices[curr.from].displacement,
			posMulN(posDivN(difference, distance), fa(distance, k))
		)
		acc.vertices[curr.to].displacement = posAdd(
			acc.vertices[curr.to].displacement,
			posMulN(posDivN(difference, distance), fa(distance, k))
		)

		return acc
	}, graph)
	return graph
}

function limitDisplacement(graph: Graph, temperature: number): Graph {
	graph.vertices = Object.values(graph.vertices).reduce(
		(acc, curr) => {
			let position = posAdd(
				curr.position,
				posMul(
					posDiv(curr.displacement, posAbs(curr.displacement)),
					posMin(posAbs(curr.displacement), temperature)
				)
			)
			// position = posToBounds(position)

			return {
				...acc,
				[curr.id]: {
					...curr,
					position
				}
			}
		},
		{} as VertexMap
	)
	return graph
}

function toData(data: Data, graph: Graph): Data {
	return {
		...data,
		states: Object.values(graph.vertices).reduce<StateMap>(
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
	}
}

const cool = (x: number) => x * 0.9

export default function position(data: Data) {
	let graph = toGraph(data)
	graph = randomlyPosition(graph)

	let temperature = WIDTH / 10
	for (let i = 0; i < 50; i++) {
		graph = calculateRepulsiveForces(graph)
		graph = calculateAttractingForces(graph)
		graph = limitDisplacement(graph, temperature)
		temperature = cool(temperature)
	}

	return toData(data, graph)
}
