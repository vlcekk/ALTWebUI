import * as uuid from 'uuid'

import { Position } from '../interfaces/Position'
import Size from '../interfaces/Size'
import IState from '../interfaces/State'
import ITransition from '../interfaces/Transition'

interface Action<T> {
	type: T
}

interface DeselectAction extends Action<'deselect'> {}

interface SetBuildStateAction extends Action<'setBuildState'> {
	value: boolean
}

interface SetBuildTransitionAction extends Action<'setBuildTransition'> {
	value: boolean
}

interface SetBuildTransitionStateAction
	extends Action<'setBuildTransitionState'> {
	id: string
}

interface SelectStateAction extends Action<'selectState'> {
	id: string
}

interface SelectTransitionAction extends Action<'selectTransition'> {
	id: string
}

interface SetInputAction extends Action<'setInput'> {
	value: string
}

interface AddStateAction extends Action<'addState'> {
	state: IState
}

interface RemoveStateAction extends Action<'removeState'> {
	id: string
}

interface BuildStateAction extends Action<'buildState'> {
	position: Position
}

interface SetStatePositionAction extends Action<'setStatePosition'> {
	id: string
	position: Position
}

interface SetStateSizeAction extends Action<'setStateSize'> {
	id: string
	size: Size
}

interface AddTransitionAction extends Action<'addTransition'> {
	transition: ITransition
}

interface RemoveTransitionAction extends Action<'removeTransition'> {
	id: string
}

interface BuildTransitionAction extends Action<'buildTransition'> {}
interface ToggleHintAction extends Action<'toggleHint'> {}

export type CanvasAction =
	| DeselectAction
	| Action<'toggleBuildState'>
	| Action<'toggleBuildTransition'>
	| SetBuildStateAction
	| SetBuildTransitionAction
	| SetBuildTransitionStateAction
	| SelectStateAction
	| SelectTransitionAction
	| SetInputAction
	| AddStateAction
	| RemoveStateAction
	| BuildStateAction
	| SetStatePositionAction
	| SetStateSizeAction
	| AddTransitionAction
	| RemoveTransitionAction
	| BuildTransitionAction
	| ToggleHintAction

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
	showHint: true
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
	action: SetBuildTransitionStateAction
): State {
	const { id } = action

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

function handleSelectState(state: State, action: SelectStateAction) {
	if (state.buildState || state.buildTransition) {
		return state
	}

	const id = action.id
	if (state.selectedState === id || id === '') {
		return {
			...state,
			selectedState: '',
			text: ''
		}
	} else {
		return {
			...state,
			...deselectElements(),
			selectedState: id,
			text: state.states[action.id].name
		}
	}
}

function handleSelectTransition(state: State, action: SelectTransitionAction) {
	if (state.buildState || state.buildTransition) {
		return state
	}

	const id = action.id
	if (state.selectedTransition === id || id === '') {
		return {
			...state,
			selectedTransition: '',
			text: ''
		}
	} else {
		return {
			...state,
			...deselectElements(),
			selectedTransition: id,
			text: state.transitions[action.id].name
		}
	}
}

export function reducer(state: State, action: CanvasAction): State {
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
				buildState: action.value
			}
		case 'setBuildTransition':
			return {
				...state,
				...deselectElements(),
				buildTransition: action.value
			}
		case 'setBuildTransitionState':
			return handleSetBuildTransitionState(state, action)
		case 'selectState':
			return handleSelectState(state, action)
		case 'selectTransition':
			return handleSelectTransition(state, action)
		case 'setInput': {
			if (state.selectedState) {
				state = {
					...state,
					states: {
						...state.states,
						[state.selectedState]: {
							...state.states[state.selectedState],
							name: action.value
						}
					}
				}
			} else if (state.selectedTransition) {
				state = {
					...state,
					transitions: {
						...state.transitions,
						[state.selectedTransition]: {
							...state.transitions[state.selectedTransition],
							name: action.value
						}
					}
				}
			}
			return {
				...state,
				input: action.value
			}
		}
		case 'addState':
			return {
				...state,
				...deselectElements(),
				states: {
					...state.states,
					[action.state.id]: action.state
				}
			}
		case 'removeState': {
			const { [action.id]: value, ...states } = state.states
			return {
				...state,
				states,
				transitions: Object.values(state.transitions)
					.filter(
						t => ![t.startState, t.endState].includes(action.id)
					)
					.reduce((acc, cur) => ({ ...acc, [cur.id]: cur }), {})
			}
		}
		case 'buildState': {
			const id = uuid.v4()
			return {
				...state,
				...deselectElements(),
				states: {
					...state.states,
					[id]: {
						id,
						name: state.input || 'State',
						position: action.position,
						size: { width: 100, height: 100 }
					}
				}
			}
		}
		case 'setStatePosition': {
			const selectedState = state.states[action.id]
			if (!selectedState) return state

			return {
				...state,
				states: {
					...state.states,
					[action.id]: {
						...selectedState,
						position: action.position
					}
				}
			}
		}
		case 'setStateSize': {
			const selectedState = state.states[action.id]
			if (!selectedState) return state

			return {
				...state,
				states: {
					...state.states,
					[action.id]: {
						...selectedState,
						size: action.size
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
					[action.transition.id]: action.transition
				}
			}
		case 'removeTransition': {
			const { [action.id]: value, ...transitions } = state.transitions
			return {
				...state,
				transitions
			}
		}
		case 'buildTransition': {
			const id = uuid.v4()
			return {
				...state,
				...deselectElements(),
				transitions: {
					...state.transitions,
					[id]: {
						id,
						name: state.input || 'Transition',
						startState: state.buildTransitionStates[0],
						endState: state.buildTransitionStates[1]
					}
				}
			}
		}
		case 'toggleHint': {
			return { ...state, showHint: !state.showHint }
		}
		default:
			return state
	}
}
