import { Position } from '../interfaces/Position'
import IState from '../interfaces/State'
import ITransition from '../interfaces/Transition'

interface Action<T> {
	type: T
}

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

interface SetStatePositionAction extends Action<'setStatePosition'> {
	id: string
	position: Position
}

interface AddTransitionAction extends Action<'addTransition'> {
	transition: ITransition
}

interface RemoveTransitionAction extends Action<'removeTransition'> {
	id: string
}

export type CanvasAction =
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
	| SetStatePositionAction
	| AddTransitionAction
	| RemoveTransitionAction

export interface State {
	input: string
	selectedState: string
	selectedTransition: string
	buildState: boolean
	buildTransition: boolean
	buildTransitionStates: string[]
	states: { [key: string]: IState }
	transitions: { [key: string]: ITransition }
}

export const initialState: State = {
	input: '',
	selectedState: '',
	selectedTransition: '',
	buildState: false,
	buildTransition: false,
	buildTransitionStates: [],
	states: {},
	transitions: {}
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
	if (state.selectedState === id) {
		return {
			...state,
			selectedState: '',
			text: ''
		}
	} else {
		const el = document.getElementById(id + 'text')
		const text = el ? el.innerHTML : ''

		return {
			...state,
			selectedState: id,
			text
		}
	}
}

export function reducer(state: State, action: CanvasAction): State {
	switch (action.type) {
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
			return {
				...state,
				selectedTransition:
					state.selectedTransition === action.id ? '' : action.id
			}
		case 'setInput':
			return {
				...state,
				input: action.value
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
				states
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
		default:
			return state
	}
}
