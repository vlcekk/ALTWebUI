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

export const algorithmDataActions = {
	addNode: (data: PartialProperties<AlgorithmNode, 'id'>) => createAction('addNode', data),

	addEdge: (data: Omit<AlgorithmEdge, 'id'>) => createAction('addEdge', data),

	updateNode: (id: string, node: Partial<AlgorithmNode>) =>
		createAction('updateNode', { id, node }),

	updateEdge: (id: string, edge: Partial<AlgorithmEdge>) =>
		createAction('updateEdge', { id, edge }),

	setAutomaton: (id: string, automaton: StateData) =>
		createAction('setAutomaton', { id, automaton }),

	setInputString: (id: string, value: string) =>
		createAction('setInputString', { id, value }),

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
	nodes: Map<string, AlgorithmNode>(),
	edges: Map<string, AlgorithmEdge>(),
	automatons: Map<string, StateData>(),
	stringValues: Map<string, string>(),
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
				nodes: state.nodes.update(id, () => ({ ...action.payload, id })),
				outputValues: Map()
			}
		}
		case 'addEdge': {
			const id = uuid.v4()
			const newEdges = state.edges.update(id, () => ({ ...action.payload, id }))
			return {
				...state,
				edges: newEdges,
				errorEdges: detectCycles(newEdges.toSet()),
				outputValues: Map()
			}
		}
		case 'updateNode': {
			const { id, node } = action.payload

			return {
				...state,
				nodes: state.nodes.update(id, (oldNode: AlgorithmNode) => ({
					...oldNode,
					...node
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
		case 'setAutomaton': {
			const { id, automaton } = action.payload
			return {
				...state,
				nodes: state.nodes.update(id, node => ({
					...node,
					resultType: automanAlibTypeMap[classifyAutomaton(automaton)]
				})),
				automatons: state.automatons.set(id, automaton),
				outputValues: Map()
			}
		}
		case 'setInputString': {
			const { id, value } = action.payload
			return {
				...state,
				stringValues: state.stringValues.set(id, value),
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
				outputValues: Map(),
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
