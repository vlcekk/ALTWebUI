import { Position } from '../interfaces/Position'
import Size from '../interfaces/Size'
import IState from '../interfaces/State'
import ITransition from '../interfaces/Transition'
import { persistState } from './persist'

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
	setInitialState: (id: string) => createAction('setInitialState', id),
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
	initialState: string
	states: { [key: string]: IState }
	transitions: { [key: string]: ITransition }
	showHint: boolean
	error: string
	nameCount: number
	transitionCount: number
}

export const initialState: State = {
	input: '',
	selectedState: '',
	selectedTransition: '',
	buildState: false,
	buildTransition: false,
	buildTransitionStates: [],
	initialState: '',
	states: {},
	transitions: {},
	showHint: true,
	error: '',
	nameCount: 1,
	transitionCount: 1
}

function deselectElements(): Partial<State> {
	return {
		selectedState: '',
		selectedTransition: '',
		buildState: false,
		buildTransition: false,
		buildTransitionStates: [],
		input: ''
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
			input: state.states[id].id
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
	let newState = state
	switch (action.type) {
		case 'deselect': {
			newState = {
				...state,
				...deselectElements()
			}
			break
		}
		case 'toggleBuildState': {
			newState = {
				...state,
				...deselectElements(),
				buildState: !state.buildState
			}
			break
		}
		case 'toggleBuildTransition': {
			newState = {
				...state,
				...deselectElements(),
				buildTransition: !state.buildTransition
			}
			break
		}
		case 'setBuildState': {
			newState = {
				...state,
				...deselectElements(),
				buildState: action.payload
			}
			break
		}
		case 'setBuildTransition': {
			newState = {
				...state,
				...deselectElements(),
				buildTransition: action.payload
			}
			break
		}
		case 'setBuildTransitionState': {
			newState = handleSetBuildTransitionState(state, action)
			break
		}
		case 'selectState': {
			newState = handleSelectState(state, action)
			break
		}
		case 'selectTransition': {
			newState = handleSelectTransition(state, action)
			break
		}
		case 'setInput': {
			const text = action.payload
			if (state.selectedState) {
				if (
					Object.keys(state.states).includes(text) &&
					text !== state.selectedState
				) {
					newState = {
						...state,
						input: text,
						error: 'State with the same name already exists'
					}
					break
				}

				const {
					[state.selectedState]: oldState,
					...restStates
				} = state.states
				const selectedState = state.states[state.selectedState]
				newState = {
					...state,
					selectedState: text,
					error: '',
					states: {
						...restStates,
						[text]: {
							...selectedState,
							id: text
						}
					}
				}
			} else if (state.selectedTransition) {
				if (
					Object.keys(state.transitions).includes(text) &&
					text !== state.selectedTransition
				) {
					newState = {
						...state,
						input: text,
						error: 'Transition with the same name already exists'
					}
					break
				}

				const {
					[state.selectedTransition]: oldTransition,
					...restTransitions
				} = state.transitions
				const selectedTransition =
					state.transitions[state.selectedTransition]
				newState = {
					...state,
					selectedTransition: text,
					error: '',
					transitions: {
						...restTransitions,
						[text]: {
							...selectedTransition,
							id: text
						}
					}
				}
			}
			newState = {
				...newState,
				input: text
			}
			break
		}
		case 'addState': {
			newState = {
				...state,
				...deselectElements(),
				states: {
					...state.states,
					[action.payload.id]: action.payload
				}
			}
			break
		}
		case 'removeState': {
			const id = action.payload || state.selectedState || ''
			const { [id]: _, ...states } = state.states
			newState = {
				...state,
				states,
				selectedState: '',
				transitions: Object.values(state.transitions)
					.filter(t => ![t.startState, t.endState].includes(id))
					.reduce((acc, cur) => ({ ...acc, [cur.id]: cur }), {})
			}
			break
		}
		case 'buildState': {
			const hasName = !!state.input
			const id = hasName ? state.input : 'State' + state.nameCount

			if (Object.keys(state.states).includes(id)) {
				newState = {
					...state,
					error: 'State with the same name already exists'
				}
				break
			}

			newState = {
				...state,
				...deselectElements(),
				input: '',
				nameCount: hasName ? state.nameCount : state.nameCount + 1,
				states: {
					...state.states,
					[id]: {
						id,
						position: action.payload,
						size: { width: 100, height: 100 }
					}
				}
			}
			break
		}
		case 'setStatePosition': {
			const selectedState = state.states[action.payload.id]
			if (!selectedState) newState = state

			newState = {
				...state,
				states: {
					...state.states,
					[action.payload.id]: {
						...selectedState,
						position: action.payload.position
					}
				}
			}
			break
		}
		case 'setStateSize': {
			const selectedState = state.states[action.payload.id]
			if (!selectedState) newState = state

			newState = {
				...state,
				states: {
					...state.states,
					[action.payload.id]: {
						...selectedState,
						size: action.payload.size
					}
				}
			}
			break
		}
		case 'addTransition': {
			newState = {
				...state,
				...deselectElements(),
				transitions: {
					...state.transitions,
					[action.payload.id]: action.payload
				}
			}
			break
		}
		case 'removeTransition': {
			const id = action.payload || state.selectedTransition || ''
			const { [id]: _, ...transitions } = state.transitions
			newState = {
				...state,
				selectedTransition: '',
				transitions
			}
			break
		}
		case 'buildTransition': {
			const id = state.input || 'Transition'

			if (Object.keys(state.transitions).includes(id)) {
				newState = {
					...state,
					error: 'Transition with the same name already exists'
				}
				break
			}

			newState = {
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
			break
		}
		case 'setInitialState': {
			newState = { ...state, initialState: action.payload }
			break
		}
		case 'toggleHint': {
			newState = { ...state, showHint: !state.showHint }
			break
		}
		case 'setError': {
			newState = { ...state, error: action.payload }
			break
		}
		default: {
			newState = state
			break
		}
	}
	persistState(newState)
	return newState
}
