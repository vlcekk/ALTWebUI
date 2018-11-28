import * as React from 'react'
const { createContext, useContext, useReducer, useEffect } = React

import { CanvasAction, initialState, reducer, State } from '../state/canvas'

const context = createContext([
	initialState,
	() => {
		return
	}
] as [State, React.Dispatch<CanvasAction>])

export const Provider: React.ComponentType = ({ children }) => {
	const [state, dispatch] = useReducer(reducer, initialState)

	useEffect(() => {
		const handleKey = (e: KeyboardEvent) => {
			if (e.key === 'Delete') {
				if (state.selectedState) {
					const selected = state.selectedState
					dispatch({ type: 'selectState', id: '' })
					dispatch({ type: 'removeState', id: selected })
				} else if (state.selectedTransition) {
					const selected = state.selectedTransition
					dispatch({ type: 'selectTransition', id: '' })
					dispatch({
						type: 'removeTransition',
						id: selected
					})
				}
			} else if (e.key === 'Escape') {
				dispatch({ type: 'selectState', id: '' })
				dispatch({ type: 'selectTransition', id: '' })
			} else if (e.key === 'Enter') {
				if (
					state.buildTransition &&
					state.buildTransitionStates.length === 2
				) {
					dispatch({ type: 'buildTransition' })
				}
			} else if (e.key === 's') {
				if (
					state.selectedState ||
					state.selectedTransition ||
					state.buildState ||
					state.buildTransition
				)
					return
				e.preventDefault()
				dispatch({ type: 'toggleBuildState' })
			} else if (e.key === 't') {
				if (
					state.selectedState ||
					state.selectedTransition ||
					state.buildState ||
					state.buildTransition
				)
					return
				e.preventDefault()
				dispatch({ type: 'toggleBuildTransition' })
			}
		}

		document.addEventListener('keydown', handleKey)
		return () => {
			document.removeEventListener('keydown', handleKey)
		}
	})

	return (
		<context.Provider value={[state, dispatch]}>
			{children}
		</context.Provider>
	)
}

export default () => {
	return useContext(context)
}
