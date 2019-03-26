import Data from '../interfaces/Data'
import Graph, { Vertex, VertexMap, Layers } from '../interfaces/Graph'

interface IDVertex extends Partial<Vertex> {
	id: string
}

export const createVertex = (data: IDVertex): Vertex => {
	const defaults: Partial<Vertex> = {
		name: '',
		isMarked: false,
		isTemp: false,
		medianCrossing: 0,
		layer: 0,
		size: 0,
		index: 0,
		displacement: { x: 0, y: 0 },
		position: { x: 0, y: 0 }
	}

	return Object.assign({}, defaults, data) as Vertex
}

export const toGraph = (data: Data): Graph => ({
	vertices: Object.values(data.states).reduce(
		(acc, curr) => ({
			...acc,
			[curr.id]: createVertex({
				id: curr.id,
				name: curr.name,
				position: curr.position
			})
		}),
		{} as VertexMap
	),
	edges: Object.values(data.transitions).map(t => ({
		id: t.id,
		from: t.startState,
		to: t.endState,
		makesCycle: false,
		name: t.name
	})),
	layers: []
})

export const toVertices = (layers: Layers) =>
	layers.reduce<string[]>((acc, curr) => [...acc, ...curr], [])
