import { Position } from '../interfaces/Position'
import Size from '../interfaces/Size'
import IState from '../interfaces/State'
import ITransition from '../interfaces/Transition'

type FunctionType = (...args: any[]) => any
interface ActionCreatorsMapObject {
	[actionCreator: string]: FunctionType
}

type ActionsUnion<A extends ActionCreatorsMapObject> = ReturnType<A[keyof A]>

interface Action<T extends string> {
	type: T
}
interface ActionWithPayload<T extends string, P> extends Action<T> {
	payload: P
}

function createAction<T extends string>(type: T): Action<T>
function createAction<T extends string, P>(
	type: T,
	payload: P
): ActionWithPayload<T, P>
function createAction<T extends string, P>(type: T, payload?: P) {
	return payload === undefined ? { type } : { type, payload }
}

export const Actions = {
	deselect: () => createAction('deselect'),
	toggleBuildState: () => createAction('toggleBuildState'),
	toggleBuildTransition: () => createAction('toggleBuildTransition'),
	setBuildState: (value: boolean) => createAction('setBuildState', value),
	setBuildTransition: (value: boolean) =>
		createAction('setBuildTransition', value),
	setBuildTransitionState: (id: string) =>
		createAction('setBuildTransitionState', id),
	selectState: (id: string) => createAction('selectState', id),
	selectTransition: (id: string) => createAction('selectTransition', id),
	setInput: (value: string) => createAction('setInput', value),
	addState: (state: IState) => createAction('addState', state),
	removeState: (id?: string) => createAction('removeState', id),
	buildState: (position: Position) => createAction('buildState', position),
	setStatePosition: (id: string, position: Position) =>
		createAction('setStatePosition', { id, position }),
	setStateSize: (id: string, size: Size) =>
		createAction('setStateSize', { id, size }),
	addTransition: (transition: ITransition) =>
		createAction('addTransition', transition),
	removeTransition: (id?: string) => createAction('removeTransition', id),
	buildTransition: () => createAction('buildTransition'),
	toggleHint: () => createAction('toggleHint'),
	setError: (error: string) => createAction('setError', error)
}

export type Actions = ActionsUnion<typeof Actions>

export interface State {
	input: string
	selectedState: string
	selectedTransition: string
	buildState: boolean
	buildTransition: boolean
	buildTransitionStates: string[]
	states: { [key: string]: IState }
	transitions: { [key: string]: ITransition }
	showHint: boolean
	error: string
}

export const initialState: State = {
	input: '',
	selectedState: '',
	selectedTransition: '',
	buildState: false,
	buildTransition: false,
	buildTransitionStates: [],
	states: {},
	transitions: {},
	showHint: true,
	error: ''
}

function deselectElements(): Partial<State> {
	return {
		selectedState: '',
		selectedTransition: '',
		buildState: false,
		buildTransition: false,
		buildTransitionStates: []
	}
}

function handleSetBuildTransitionState(
	state: State,
	action: ReturnType<typeof Actions.setBuildTransitionState>
): State {
	const id = action.payload

	if (state.buildTransitionStates.includes(id)) {
		return {
			...state,
			buildTransitionStates: state.buildTransitionStates.filter(
				s => s !== id
			)
		}
	} else if (state.buildTransitionStates.length >= 2) {
		return {
			...state,
			buildTransitionStates: [state.buildTransitionStates.pop()!, id]
		}
	} else {
		return {
			...state,
			buildTransitionStates: [...state.buildTransitionStates, id]
		}
	}
}

function handleSelectState(
	state: State,
	action: ReturnType<typeof Actions.selectState>
): State {
	if (state.buildState || state.buildTransition) {
		return state
	}

	const id = action.payload
	if (state.selectedState === id || id === '') {
		return {
			...state,
			selectedState: '',
			input: ''
		}
	} else {
		return {
			...state,
			...deselectElements(),
			selectedState: id,
			input: state.states[action.payload].id
		}
	}
}

function handleSelectTransition(
	state: State,
	action: ReturnType<typeof Actions.selectTransition>
): State {
	if (state.buildState || state.buildTransition) {
		return state
	}

	const id = action.payload
	if (state.selectedTransition === id || id === '') {
		return {
			...state,
			selectedTransition: '',
			input: ''
		}
	} else {
		return {
			...state,
			...deselectElements(),
			selectedTransition: id,
			input: state.transitions[action.payload].id
		}
	}
}

export function reducer(state: State, action: Actions): State {
	switch (action.type) {
		case 'deselect':
			return {
				...state,
				...deselectElements()
			}
		case 'toggleBuildState':
			return {
				...state,
				...deselectElements(),
				buildState: !state.buildState
			}
		case 'toggleBuildTransition':
			return {
				...state,
				...deselectElements(),
				buildTransition: !state.buildTransition
			}
		case 'setBuildState':
			return {
				...state,
				...deselectElements(),
				buildState: action.payload
			}
		case 'setBuildTransition':
			return {
				...state,
				...deselectElements(),
				buildTransition: action.payload
			}
		case 'setBuildTransitionState':
			return handleSetBuildTransitionState(state, action)
		case 'selectState':
			return handleSelectState(state, action)
		case 'selectTransition':
			return handleSelectTransition(state, action)
		case 'setInput': {
			const text = action.payload
			if (state.selectedState) {
				if (
					Object.keys(state.states).includes(text) &&
					text !== state.selectedState
				) {
					return {
						...state,
						input: text,
						error: 'State with the same name already exists'
					}
				}

				state = {
					...state,
					error: '',
					states: {
						...state.states,
						[state.selectedState]: {
							...state.states[state.selectedState],
							id: text
						}
					}
				}
			} else if (state.selectedTransition) {
				if (
					Object.keys(state.transitions).includes(text) &&
					text !== state.selectedTransition
				) {
					return {
						...state,
						input: text,
						error: 'Transition with the same name already exists'
					}
				}

				state = {
					...state,
					transitions: {
						...state.transitions,
						[state.selectedTransition]: {
							...state.transitions[state.selectedTransition],
							id: text
						}
					}
				}
			}
			return {
				...state,
				input: text
			}
		}
		case 'addState':
			return {
				...state,
				...deselectElements(),
				states: {
					...state.states,
					[action.payload.id]: action.payload
				}
			}
		case 'removeState': {
			const id = action.payload || state.selectedState || ''
			const { [id]: _, ...states } = state.states
			return {
				...state,
				states,
				selectedState: '',
				transitions: Object.values(state.transitions)
					.filter(t => ![t.startState, t.endState].includes(id))
					.reduce((acc, cur) => ({ ...acc, [cur.id]: cur }), {})
			}
		}
		case 'buildState': {
			const id = state.input || 'State'

			if (Object.keys(state.states).includes(id)) {
				return {
					...state,
					error: 'State with the same name already exists'
				}
			}

			return {
				...state,
				...deselectElements(),
				input: '',
				states: {
					...state.states,
					[id]: {
						id,
						position: action.payload,
						size: { width: 100, height: 100 }
					}
				}
			}
		}
		case 'setStatePosition': {
			const selectedState = state.states[action.payload.id]
			if (!selectedState) return state

			return {
				...state,
				states: {
					...state.states,
					[action.payload.id]: {
						...selectedState,
						position: action.payload.position
					}
				}
			}
		}
		case 'setStateSize': {
			const selectedState = state.states[action.payload.id]
			if (!selectedState) return state

			return {
				...state,
				states: {
					...state.states,
					[action.payload.id]: {
						...selectedState,
						size: action.payload.size
					}
				}
			}
		}
		case 'addTransition':
			return {
				...state,
				...deselectElements(),
				transitions: {
					...state.transitions,
					[action.payload.id]: action.payload
				}
			}
		case 'removeTransition': {
			const id = action.payload || state.selectedTransition || ''
			const { [id]: _, ...transitions } = state.transitions
			return {
				...state,
				selectedTransition: '',
				transitions
			}
		}
		case 'buildTransition': {
			const id = state.input || 'Transition'

			if (Object.keys(state.transitions).includes(id)) {
				return {
					...state,
					error: 'Transition with the same name already exists'
				}
			}

			return {
				...state,
				...deselectElements(),
				input: '',
				transitions: {
					...state.transitions,
					[id]: {
						id,
						startState: state.buildTransitionStates[0],
						endState: state.buildTransitionStates[1]
					}
				}
			}
		}
		case 'toggleHint': {
			return { ...state, showHint: !state.showHint }
		}
		case 'setError': {
			return { ...state, error: action.payload }
		}
		default:
			return state
	}
}
