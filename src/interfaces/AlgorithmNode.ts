import { AlgorithmParam, AlibType } from './Algorithms'
import Position from '../interfaces/Position'

export type AlgorithmNodeType = 'inputString' | 'inputAutomaton' | 'output' | 'algorithm'
export default interface AlgorithmNode {
	id: string
	nodeType: AlgorithmNodeType
	name: string
	position: Position
	height: number
	width: number
	params: AlgorithmParam[]
	resultType: AlibType
}
