import * as uuid from 'uuid'
import { Map } from 'immutable'
import Position from '../interfaces/Position'
import { ActionsUnion, createAction } from '../utils/redux'
import { AlgorithmParam, AlibType } from '../interfaces/Algorithms'
import AlgorithmNode from '../interfaces/AlgorithmNode'
import Edge from '../interfaces/Edge'


export const Actions = {
	addNode: (data: Omit<AlgorithmNode, 'id'>) =>
		createAction('addNode', data),

	addEdge: (data: Omit<Edge, 'id'>) =>
		createAction('addEdge', data),

	updateNode: (id: string, node: Partial<AlgorithmNode>) =>
		createAction('updateNode', { id, node }),

	updateEdge: (id: string, edge: Partial<Edge>) =>
		createAction('updateEdge', { id, edge }),

	removeNode: (id: string) => createAction('removeNode', id),

	removeEdge: (id: string) => createAction('removeEdge', id),
}

export type Actions = ActionsUnion<typeof Actions>

export interface State {
  nodes: Map<string, AlgorithmNode>,
  edges: Map<string, Edge>
}

export const initialState: State = {
	nodes: Map<string, AlgorithmNode>(),
	edges: Map<string, Edge>()
}

function reducer(state = initialState, action: Actions): State {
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
				nodes: state.nodes.update()
			}
		}
		case 'updateTransition': {
			const { id, transition } = action.payload
			if (!state.transitions.hasOwnProperty(id)) return state

			return {
				...state,
				transitions: {
					...state.transitions,
					[id]: {
						...state.transitions[id],
						...transition
					}
				}
			}
		}
		case 'removeState': {
			const id = action.payload
			if (!state.states.hasOwnProperty(id)) return state
			const { [id]: _, ...states } = state.states
			return {
				...state,
				states,
				initialStates: state.initialStates.filter(s => s !== id),
				finalStates: state.finalStates.filter(s => s !== id),
				transitions: Object.values(state.transitions)
					.filter(t => ![t.startState, t.endState].includes(id))
					.reduce((acc, cur) => ({ ...acc, [cur.id]: cur }), {})
			}
		}
		case 'removeTransition': {
			const id = action.payload
			if (!state.transitions.hasOwnProperty(id)) return state
			const { [id]: _, ...transitions } = state.transitions
			return {
				...state,
				transitions
			}
		}
		case 'toggleInitialState': {
			const id = action.payload
			const states = state.initialStates
			const initialStates = states.includes(id)
				? states.filter(s => s !== id)
				: [...states, id]
			return {
				...state,
				initialStates
			}
		}
		case 'toggleFinalState': {
			const id = action.payload
			const states = state.finalStates
			const finalStates = states.includes(id)
				? states.filter(s => s !== id)
				: [...states, id]
			return {
				...state,
				finalStates
			}
		}
		case 'set': {
			return {
				...initialState,
				...action.payload
			}
		}
}

export default reducer
