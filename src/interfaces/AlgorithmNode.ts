import { AlgorithmParam, AlibType, AlibTemplateType } from './Algorithms'
import Position from './Position'
import StateData from './StateData'

export const inputNodeTypes = [
	'inputString',
	'inputAutomaton',
	'inputInt',
	'inputBoolean'
] as const

export type InputNodeType = typeof inputNodeTypes[number]

export const outputNodeTypes = [
	'output',
	'outputString',
	'outputDot',
	'outputAutomaton'
] as const

export type OutputNodeType = typeof outputNodeTypes[number]

export type NodeType = 'algorithm' | InputNodeType | OutputNodeType

export const isInputNode = (nodeType: NodeType): nodeType is InputNodeType =>
	inputNodeTypes.includes(nodeType as InputNodeType)

export const isOutputNode = (nodeType: NodeType): nodeType is OutputNodeType =>
	outputNodeTypes.includes(nodeType as OutputNodeType)

export type AlgorithmNodeValue = string | number | boolean | StateData

export default interface AlgorithmNode {
	id: string
	nodeType: NodeType
	name: string
	position: Position
	height: number
	width: number
	params: AlgorithmParam[]
	templateParams: AlibTemplateType[]
	resultType: AlibType
	value?: AlgorithmNodeValue
}
