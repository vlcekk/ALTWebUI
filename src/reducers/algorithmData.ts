import * as uuid from 'uuid'
import { Map } from 'immutable'
import { ActionsUnion, createAction } from '../utils/redux'
import AlgorithmNode from '../interfaces/AlgorithmNode'
import AlgorithmEdge from '../interfaces/AlgorithmEdge'
import StateData from '../interfaces/StateData'
import {
	automanAlibTypeMap,
	classifyAutomaton
} from '../interfaces/AutomatonTypes'

export const algorithmDataActions = {
	addNode: (data: Omit<AlgorithmNode, 'id'>) => createAction('addNode', data),

	addEdge: (data: Omit<AlgorithmEdge, 'id'>) => createAction('addEdge', data),

	updateNode: (id: string, node: Partial<AlgorithmNode>) =>
		createAction('updateNode', { id, node }),

	updateEdge: (id: string, edge: Partial<AlgorithmEdge>) =>
		createAction('updateEdge', { id, edge }),

	updateGhostNode: (node: Partial<AlgorithmNode>) =>
		createAction('updateGhostNode', node),

	updateGhostEdge: (edge: Partial<AlgorithmEdge>) =>
		createAction('updateGhostEdge', edge),

	removeNode: (id: string) => createAction('removeNode', id),

	removeEdge: (id: string) => createAction('removeEdge', id),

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

export interface AlgorithmGraphState {
	nodes: Map<string, AlgorithmNode>
	edges: Map<string, AlgorithmEdge>
	ghostNode: AlgorithmNode
	ghostEdge: AlgorithmEdge
	/** Maps automaton input node id to StateData value */
	automatons: Map<string, StateData>
	/** Maps string input node id to its value */
	stringValues: Map<string, string>
	/** Maps string output node id to its value */
	outputValues: Map<string, string>
}

export const initialAlgorithmState: AlgorithmGraphState = {
	nodes: Map<string, AlgorithmNode>(),
	edges: Map<string, AlgorithmEdge>(),
	ghostNode: {
		id: 'ghostNode',
		height: 0,
		width: 0,
		name: '',
		params: [],
		templateParams: [],
		position: { x: 0, y: 0 },
		resultType: '',
		nodeType: 'algorithm'
	},
	ghostEdge: {
		id: 'ghostEdge',
		type: '',
		startNodeId: '',
		endNodeId: '',
		endParamIndex: -1
	},
	automatons: Map<string, StateData>(),
	stringValues: Map<string, string>(),
	outputValues: Map<string, string>()
}

export const algorithmReducer = (
	state = initialAlgorithmState,
	action: Actions
): AlgorithmGraphState => {
	switch (action.type) {
		case 'addNode': {
			const id = uuid.v4()
			return {
				...state,
				nodes: state.nodes.update(id, () => ({ ...action.payload, id }))
			}
		}
		case 'addEdge': {
			const id = uuid.v4()
			return {
				...state,
				edges: state.edges.update(id, () => ({ ...action.payload, id }))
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
		case 'updateGhostNode': {
			return {
				...state,
				ghostNode: {
					...state.ghostNode,
					...action.payload
				}
			}
		}
		case 'updateGhostEdge': {
			return {
				...state,
				ghostEdge: {
					...state.ghostEdge,
					...action.payload
				}
			}
		}
		case 'removeNode': {
			const id = action.payload
			return {
				...state,
				nodes: state.nodes.remove(id)
			}
		}
		case 'removeEdge': {
			const id = action.payload
			return {
				...state,
				edges: state.edges.remove(id)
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
				automatons: state.automatons.set(id, automaton)
			}
		}
		case 'setInputString': {
			const { id, value } = action.payload
			return {
				...state,
				stringValues: state.stringValues.set(id, value)
			}
		}
		case 'setOutputValues': {
			return {
				...state,
				outputValues: action.payload
			}
		}
		case 'deleteNode': {
			return {
				...state,
				nodes: state.nodes.delete(action.payload),
				edges: state.edges.filter(
					({ startNodeId, endNodeId }) =>
						![startNodeId, endNodeId].includes(action.payload)
				)
			}
		}
		case 'deleteEdge': {
			return {
				...state,
				edges: state.edges.delete(action.payload)
			}
		}
		default: {
			return state
		}
	}
}
