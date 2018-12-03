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
				dispatch({ type: 'deselect' })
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

		function handleContextMenu(e: MouseEvent) {
			e.preventDefault()
			dispatch({ type: 'deselect' })
		}

		document.addEventListener('keydown', handleKey)
		document.addEventListener('contextmenu', handleContextMenu)
		return () => {
			document.removeEventListener('keydown', handleKey)
			document.removeEventListener('contextmenu', handleContextMenu)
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
