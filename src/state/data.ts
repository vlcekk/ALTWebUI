import * as uuid from 'uuid'

import Position from '../interfaces/Position'
import Size from '../interfaces/Size'
import IState from '../interfaces/State'
import ITransition from '../interfaces/Transition'
import { ActionsUnion, createAction } from '../utils/state'

export const Actions = {
	addState: (data: { name: string; position: Position; size: Size }) =>
		createAction('addState', data),
	addInitialState: (id: string) => createAction('addInitialState', id),
	addFinalState: (id: string) => createAction('addFinalState', id),
	addTransition: (transition: ITransition) =>
		createAction('addTransition', transition),
	updateState: (id: string, state: Partial<IState>) =>
		createAction('updateState', { id, state }),
	updateTransition: (id: string, transition: Partial<ITransition>) =>
		createAction('updateTransition', { id, transition }),
	removeState: (id: string) => createAction('removeState', id),
	removeInitialState: (id: string) => createAction('removeInitialState', id),
	removeFinalState: (id: string) => createAction('removeFinalState', id),
	removeTransition: (id: string) => createAction('removeTransition', id)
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
			return {
				...state,
				states: {
					...state.states,
					[id]: {
						id,
						...action.payload
					}
				}
			}
		}
		case 'addInitialState': {
			const id = action.payload
			if (state.initialStates.includes(id)) return state
			return {
				...state,
				initialStates: [...state.initialStates, id]
			}
		}
		case 'addFinalState': {
			const id = action.payload
			if (state.finalStates.includes(id)) return state
			return {
				...state,
				finalStates: [...state.finalStates, id]
			}
		}
		case 'addTransition': {
			const transition = action.payload
			if (state.transitions.hasOwnProperty(transition.id)) return state
			return {
				...state,
				transitions: {
					...state.transitions,
					[transition.id]: transition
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
				transitions: Object.values(state.transitions)
					.filter(t => ![t.startState, t.endState].includes(id))
					.reduce((acc, cur) => ({ ...acc, [cur.id]: cur }), {})
			}
		}
		case 'removeInitialState': {
			const id = action.payload
			return {
				...state,
				initialStates: state.initialStates.filter(s => s !== id)
			}
		}
		case 'removeFinalState': {
			const id = action.payload
			return {
				...state,
				finalStates: state.finalStates.filter(s => s !== id)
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
		default:
			return state
	}
}
