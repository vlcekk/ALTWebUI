import { AlgorithmParam, AlibType } from './Algorithms'
import Position from '../interfaces/Position'

export type AlgorithmNodeType = 'input' | 'output' | 'algorithm'
export default interface AlgorithmNode {
	id: string
	nodeType: AlgorithmNodeType
	name: string
	value: string
	position: Position
	height: number
	width: number
	params: AlgorithmParam[]
	resultType: AlibType
}
