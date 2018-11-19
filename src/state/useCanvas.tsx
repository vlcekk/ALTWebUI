import { useReducer, useEffect } from 'react'

const TOGGLE_BUILD_STATE = 'TOGGLE_BUILD_STATE'
const TOGGLE_BUILD_TRANSITION = 'TOGGLE_BUILD_TRANSITION'
const SELECT_STATE = 'SELECT_STATE'
const SELECT_TRANSITION = 'SELECT_TRANSITION'

interface Action {
	type: string
	payload?: any
}

export const toggleBuildState: Action = {
	type: TOGGLE_BUILD_STATE
}

export const toggleBuildTransition: Action = {
	type: TOGGLE_BUILD_TRANSITION
}

export const selectState: Action = {
	type: SELECT_STATE
}

export const selectTransition: Action = {
	type: SELECT_TRANSITION
}

interface State {
	input: string
	selectedState: string
	selectedTransition: string
	buildState: boolean
	buildTransition: boolean
}

function handleSelectState(state: State, action: Action) {
	const id = action.payload.id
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

function reducer(state: State, action: Action) {
	switch (action.type) {
		case TOGGLE_BUILD_STATE:
			return { ...state, buildState: !state.buildState }
		case TOGGLE_BUILD_TRANSITION:
			return { ...state, buildTransition: !state.buildTransition }
		case SELECT_STATE:
			return handleSelectState(state, action)
		case SELECT_TRANSITION:
			return {
				...state,
				selectedTransition:
					state.selectedTransition === action.payload.id
						? ''
						: action.payload.id
			}
		default:
			return state
	}
}

const inititalState: State = {
	input: '',
	selectedState: '',
	selectedTransition: '',
	buildState: false,
	buildTransition: false
}

function useCanvas() {
	const [state, dispatch] = useReducer(reducer, inititalState)

	useEffect(() => {
		if (!state.selectedState) return

		const handleKey = (e: KeyboardEvent) => {
			if (e.key === 'Delete') {
				const el = document.getElementById(state.selectedState + 'g')!
				el.parentNode!.removeChild(el)
			} else if (e.key === 'Escape') {
				dispatch(selectState)
			}
		}

		document.addEventListener('keydown', handleKey)
		return () => {
			document.removeEventListener('keydown', handleKey)
		}
	})

	return [state, dispatch]
}

export default useCanvas
