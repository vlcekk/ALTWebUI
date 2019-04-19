import { StateType } from '../interfaces/State'
import { ActionsUnion, createAction } from '../utils/state'

type Algorithm = 'force' | 'layer'
type MouseMode = 'vertical' | 'horizontal' | 'default'

export const Actions = {
	setInput: (text: string) => createAction('setInput', text),
	setAlgorithm: (value: Algorithm) => createAction('setAlgorithm', value),
	resetInput: () => createAction('resetInput'),
	addError: (error: string) => createAction('addError', error),
	setErrors: (errors: string[]) => createAction('setErrors', errors),
	resetErrors: () => createAction('resetErrors'),
	toggleBuildState: (stateType?: StateType) =>
		createAction('toggleBuildState', stateType),
	toggleBuildTransition: () => createAction('toggleBuildTransition'),
	setBuildState: (value: boolean) => createAction('setBuildState', value),
	setBuildTransition: (value: boolean) =>
		createAction('setBuildTransition', value),
	toggleShowHint: () => createAction('toggleShowHint'),
	setShowExplore: (value: boolean) => createAction('setShowExplore', value),
	reset: () => createAction('reset'),
	setConfirmText: (value: string) => createAction('setConfirmText', value),
	setGrid: (value: boolean) => createAction('setGrid', value),
	setMouseMode: (value: MouseMode) => createAction('setMouseMode', value)
}

export type Actions = ActionsUnion<typeof Actions>

export interface State {
	input: string
	errors: string[]
	buildState: boolean
	buildStateType?: StateType
	buildTransition: boolean
	showHint: boolean
	showExplore: boolean
	algorithm: Algorithm
	confirmText: string
	grid: boolean
	mouseMode: MouseMode
}

export const initialState: State = {
	input: '',
	errors: [],
	buildState: false,
	buildTransition: false,
	showHint: true,
	showExplore: false,
	algorithm: 'layer',
	confirmText: '',
	grid: false,
	mouseMode: 'default'
}

function reducer(state = initialState, action: Actions): State {
	switch (action.type) {
		case 'setInput': {
			return {
				...state,
				input: action.payload
			}
		}
		case 'setAlgorithm': {
			return {
				...state,
				algorithm: action.payload
			}
		}
		case 'resetInput': {
			return {
				...state,
				input: ''
			}
		}
		case 'addError': {
			return {
				...state,
				errors: [...state.errors, action.payload]
			}
		}
		case 'setErrors': {
			return {
				...state,
				errors: action.payload
			}
		}
		case 'resetErrors': {
			return {
				...state,
				errors: []
			}
		}
		case 'toggleBuildState': {
			return {
				...state,
				buildState: !state.buildState,
				buildStateType: action.payload
			}
		}
		case 'toggleBuildTransition': {
			return {
				...state,
				buildTransition: !state.buildTransition
			}
		}
		case 'setBuildState': {
			return {
				...state,
				buildState: action.payload
			}
		}
		case 'setBuildTransition': {
			return {
				...state,
				buildTransition: action.payload
			}
		}
		case 'toggleShowHint': {
			return {
				...state,
				showHint: !state.showHint
			}
		}
		case 'setShowExplore': {
			return {
				...state,
				showExplore: action.payload
			}
		}
		case 'reset': {
			return {
				...state,
				buildState: false,
				buildTransition: false,
				input: '',
				errors: []
			}
		}
		case 'setConfirmText': {
			return {
				...state,
				confirmText: action.payload
			}
		}
		case 'setMouseMode': {
			return {
				...state,
				mouseMode: action.payload
			}
		}
		case 'setGrid': {
			return {
				...state,
				grid: action.payload
			}
		}
		default:
			return state
	}
}

export default reducer
