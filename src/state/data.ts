import * as uuid from 'uuid'

import Position from '../interfaces/Position'
import Size from '../interfaces/Size'
import IState, { StateType } from '../interfaces/State'
import ITransition from '../interfaces/Transition'
import { ActionsUnion, createAction } from '../utils/state'

export const Actions = {
	addState: (
		data: { name: string; position: Position; size: Size },
		type?: StateType
	) => createAction('addState', { data, type }),
	addTransition: (data: {
		name: string
		startState: string
		endState: string
	}) => createAction('addTransition', data),
	updateState: (id: string, state: Partial<IState>) =>
		createAction('updateState', { id, state }),
	updateTransition: (id: string, transition: Partial<ITransition>) =>
		createAction('updateTransition', { id, transition }),
	removeState: (id: string) => createAction('removeState', id),
	removeTransition: (id: string) => createAction('removeTransition', id),
	toggleInitialState: (id: string) => createAction('toggleInitialState', id),
	toggleFinalState: (id: string) => createAction('toggleFinalState', id),
	set: (data: State) => createAction('set', data),
	reset: () => createAction('reset')
}

export type Actions = ActionsUnion<typeof Actions>

export interface State {
	initialStates: string[]
	finalStates: string[]
	states: { [key: string]: IState }
	transitions: { [key: string]: ITransition }
}

export const initialState: State = {
	initialStates: [],
	finalStates: [],
	states: {},
	transitions: {}
}

export function reducer(state: State, action: Actions): State {
	switch (action.type) {
		case 'addState': {
			const id = uuid.v4()
			const initialStates =
				action.payload.type === 'initial'
					? [...state.initialStates, id]
					: state.initialStates
			const finalStates =
				action.payload.type === 'final'
					? [...state.finalStates, id]
					: state.finalStates
			return {
				...state,
				initialStates,
				finalStates,
				states: {
					...state.states,
					[id]: {
						...action.payload.data,
						id
					}
				}
			}
		}
		case 'addTransition': {
			const id = uuid.v4()
			return {
				...state,
				transitions: {
					...state.transitions,
					[id]: {
						...action.payload,
						id
					}
				}
			}
		}
		case 'updateState': {
			const { id, state: s } = action.payload
			if (!state.states.hasOwnProperty(id)) return state

			return {
				...state,
				states: {
					...state.states,
					[id]: Object.assign(state.states[id], s)
				}
			}
		}
		case 'updateTransition': {
			const { id, transition } = action.payload
			if (!state.transitions.hasOwnProperty(id)) return state

			return {
				...state,
				transitions: {
					...state.transitions,
					[id]: Object.assign(state.transitions[id], transition)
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
			return action.payload
		}
		case 'reset': {
			return initialState
		}
		default:
			return state
	}
}
