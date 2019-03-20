import Data from '../interfaces/Data'
import Graph, { Vertex, VertexMap, Layers } from '../interfaces/Graph'

export const toGraph = (data: Data): Graph => ({
	vertices: Object.values(data.states).reduce(
		(acc, curr) => ({
			...acc,
			[curr.id]: {
				id: curr.id,
				isMarked: false,
				isTemp: false,
				name: curr.name,
				medianCrossing: 0,
				layer: 0,
				size: 0,
				position: 0
			}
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
