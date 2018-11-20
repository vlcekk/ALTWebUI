interface SelectStateAction {
	type: 'selectState'
	id: string
}

export type Action =
	| {
			type: 'toggleBuildState'
	  }
	| {
			type: 'toggleBuildTransition'
	  }
	| {
			type: 'setBuildState'
			value: boolean
	  }
	| {
			type: 'setBuildTransition'
			value: boolean
	  }
	| SelectStateAction
	| {
			type: 'selectTransition'
			id: string
	  }
	| {
			type: 'setInput'
			value: string
	  }

export interface State {
	input: string
	selectedState: string
	selectedTransition: string
	buildState: boolean
	buildTransition: boolean
}

export const initialState: State = {
	input: '',
	selectedState: '',
	selectedTransition: '',
	buildState: false,
	buildTransition: false
}

function deselectElements(): Partial<State> {
	return {
		selectedState: '',
		selectedTransition: ''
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

export function reducer(state: State, action: Action) {
	switch (action.type) {
		case 'toggleBuildState':
			return {
				...state,
				buildState: !state.buildState,
				...deselectElements()
			}
		case 'toggleBuildTransition':
			return {
				...state,
				buildTransition: !state.buildTransition,
				...deselectElements()
			}
		case 'setBuildState':
			return {
				...state,
				buildState: action.value,
				...deselectElements()
			}
		case 'setBuildTransition':
			return {
				...state,
				buildTransition: action.value,
				...deselectElements()
			}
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
		default:
			return state
	}
}
