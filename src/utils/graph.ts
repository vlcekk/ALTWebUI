import Data from '../interfaces/Data'
import Graph, { VertexMap } from '../interfaces/Graph'

export const toGraph = (data: Data): Graph => ({
	vertices: Object.values(data.states).reduce(
		(acc, curr) => ({
			...acc,
			[curr.id]: { id: curr.id, isTemp: false }
		}),
		{} as VertexMap
	),
	edges: Object.values(data.transitions).map(t => ({
		id: t.id,
		from: t.startState,
		to: t.endState
	}))
})
