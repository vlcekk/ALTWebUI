export interface Vertex {
	id: string
	layer: number
	medianCrossing: number
	isMarked: boolean
	isTemp: boolean
	name: string
	size: number
	position: number
}

export interface VertexMap {
	[key: string]: Vertex
}

export interface Edge {
	id: string
	from: string
	to: string
	makesCycle: boolean
	name?: string
}

export type Layer = string[]
export type Layers = Layer[]

export default interface Graph {
	vertices: VertexMap
	edges: Edge[]
	layers: Layers
}
