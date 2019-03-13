export interface Vertex {
	id: string
	layer?: number
	isTemp: boolean
}

export interface VertexMap {
	[key: string]: Vertex
}

export interface Edge {
	id: string
	from: string
	to: string
}

export default interface Graph {
	vertices: VertexMap
	edges: Edge[]
}
