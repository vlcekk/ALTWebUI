import * as uuid from 'uuid'
import { Map, Set } from 'immutable'
import { ActionsUnion, createAction } from '../utils/redux'
import AlgorithmNode from '../interfaces/AlgorithmNode'
import AlgorithmEdge from '../interfaces/AlgorithmEdge'
import StateData from '../interfaces/StateData'
import {
	automanAlibTypeMap,
	classifyAutomaton
} from '../interfaces/AutomatonTypes'
import { PartialProperties } from '../interfaces/types'
import { AlgorithmGraph } from '../interfaces/AlgorithmGraph'
import { detectCycles } from '../utils/detectCycle'
import Position from '../interfaces/Position'

export const algorithmDataActions = {
	addNode: (data: PartialProperties<AlgorithmNode, 'id'>) =>
		createAction('addNode', data),

	addEdge: (data: Omit<AlgorithmEdge, 'id'>) => createAction('addEdge', data),

	positionNode: (id: string, position: Position) =>
		createAction('positionNode', { id, position }),

	resizeNodeWidth: (id: string, width: number) =>
		createAction('resizeNodeWidth', { id, width }),

	updateEdge: (id: string, edge: Partial<AlgorithmEdge>) =>
		createAction('updateEdge', { id, edge }),

	setInputAutomaton: (id: string, automaton: StateData) =>
		createAction('setInputAutomaton', { id, automaton }),

	setInputString: (id: string, value: string) =>
		createAction('setInputString', { id, value }),

	setInputNumber: (id: string, value: number) =>
		createAction('setInputNumber', { id, value }),

	setInputBoolean: (id: string, value: boolean) =>
		createAction('setInputBoolean', { id, value }),

	setOutputValues: (values: Map<string, string>) =>
		createAction('setOutputValues', values),

	deleteNode: (id: string) => createAction('deleteNode', id),
	deleteEdge: (id: string) => createAction('deleteEdge', id)
}

export type Actions = ActionsUnion<typeof algorithmDataActions>

export interface AlgorithmGraphState extends AlgorithmGraph {
	errorEdges: Set<string>
}

export const initialAlgorithmState: AlgorithmGraphState = {
	nodes: Map(),
	edges: Map(),
	outputValues: Map<string, string>(),
	errorEdges: Set()
}

export const algorithmReducer = (
	state = initialAlgorithmState,
	action: Actions
): AlgorithmGraphState => {
	switch (action.type) {
		case 'addNode': {
			const id = action.payload.id ?? uuid.v4()
			return {
				...state,
				nodes: state.nodes.update(id, () => ({
					...action.payload,
					id
				})),
				outputValues: Map()
			}
		}
		case 'addEdge': {
			const id = uuid.v4()
			const newEdges = state.edges.update(id, () => ({
				...action.payload,
				id
			}))
			return {
				...state,
				edges: newEdges,
				errorEdges: detectCycles(newEdges.toSet()),
				outputValues: Map()
			}
		}
		case 'positionNode': {
			const { id, position } = action.payload

			return {
				...state,
				nodes: state.nodes.update(id, (oldNode: AlgorithmNode) => ({
					...oldNode,
					position
				}))
			}
		}
		case 'resizeNodeWidth': {
			const { id, width } = action.payload

			return {
				...state,
				nodes: state.nodes.update(id, (oldNode: AlgorithmNode) => ({
					...oldNode,
					width
				}))
			}
		}
		case 'updateEdge': {
			const { id, edge } = action.payload

			return {
				...state,
				edges: state.edges.update(id, (oldEdge: AlgorithmEdge) => ({
					...oldEdge,
					...edge
				}))
			}
		}
		case 'setInputAutomaton': {
			const { id, automaton } = action.payload
			return {
				...state,
				nodes: state.nodes.update(id, (node) => ({
					...node,
					resultType:
						automanAlibTypeMap[classifyAutomaton(automaton)],
					value: automaton
				})),
				outputValues: Map()
			}
		}
		case 'setInputString': {
			const { id, value } = action.payload
			return {
				...state,
				nodes: state.nodes.update(id, (node) => ({
					...node,
					name: 'string',
					resultType: 'std::string',
					nodeType: 'inputString',
					value
				})),
				outputValues: Map()
			}
		}
		case 'setInputNumber': {
			const { id, value } = action.payload

			const isInt = Number.isInteger(value)
			const nodeType = isInt ? 'inputInt' : 'inputDouble'
			const type = isInt ? 'int' : 'double'

			return {
				...state,
				nodes: state.nodes.update(id, (node) => ({
					...node,
					name: type,
					resultType: type,
					nodeType,
					value
				})),
				outputValues: Map()
			}
		}
		case 'setInputBoolean': {
			const { id, value } = action.payload
			return {
				...state,
				nodes: state.nodes.update(id, (node) => ({
					...node,
					name: 'bool',
					resultType: 'bool',
					nodeType: 'inputBoolean',
					value
				})),
				outputValues: Map()
			}
		}
		case 'setOutputValues': {
			return {
				...state,
				outputValues: action.payload
			}
		}
		case 'deleteNode': {
			const newEdges = state.edges.filter(
				({ startNodeId, endNodeId }) =>
					![startNodeId, endNodeId].includes(action.payload)
			)

			return {
				...state,
				nodes: state.nodes.delete(action.payload),
				edges: newEdges,
				errorEdges: detectCycles(newEdges.toSet()),
				outputValues: Map()
			}
		}
		case 'deleteEdge': {
			const newEdges = state.edges.delete(action.payload)
			return {
				...state,
				edges: newEdges,
				errorEdges: detectCycles(newEdges.toSet()),
				outputValues: Map()
			}
		}
		default: {
			return state
		}
	}
}
