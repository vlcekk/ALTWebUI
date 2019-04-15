import Map from './Map'
import Position from './Position'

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
