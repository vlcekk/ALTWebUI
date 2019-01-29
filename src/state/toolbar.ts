import { StateType } from '../interfaces/State'
import { ActionsUnion, createAction } from '../utils/state'

export const Actions = {
	setInput: (text: string) => createAction('setInput', text),
	resetInput: () => createAction('resetInput'),
	setError: (text: string) => createAction('setError', text),
	resetError: () => createAction('resetError'),
	toggleBuildState: (stateType?: StateType) =>
		createAction('toggleBuildState', stateType),
	toggleBuildTransition: () => createAction('toggleBuildTransition'),
	setBuildState: (value: boolean) => createAction('setBuildState', value),
	setBuildTransition: (value: boolean) =>
		createAction('setBuildTransition', value),
	toggleShowHint: () => createAction('toggleShowHint'),
	reset: () => createAction('reset')
}

export type Actions = ActionsUnion<typeof Actions>

export interface State {
	input: string
	error: string
	buildState: boolean
	buildStateType?: StateType
	buildTransition: boolean
	showHint: boolean
}

export const initialState: State = {
	input: '',
	error: '',
	buildState: false,
	buildTransition: false,
	showHint: true
}

export function reducer(state: State, action: Actions): State {
	switch (action.type) {
		case 'setInput': {
			return {
				...state,
				input: action.payload
			}
		}
		case 'resetInput': {
			return {
				...state,
				input: ''
			}
		}
		case 'setError': {
			return {
				...state,
				error: action.payload
			}
		}
		case 'resetError': {
			return {
				...state,
				error: ''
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
		case 'reset': {
			return {
				...state,
				buildState: false,
				buildTransition: false,
				input: '',
				error: ''
			}
		}
		default:
			return state
	}
}
