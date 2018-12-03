import * as React from 'react'
const { createContext, useContext, useReducer, useEffect } = React

import { CanvasAction, initialState, reducer, State } from '../state/canvas'
import useCursor from './useCursor'

const context = createContext([
	initialState,
	() => {
		return
	}
] as [State, React.Dispatch<CanvasAction>])

export const Provider: React.ComponentType = ({ children }) => {
	const [state, dispatch] = useReducer(reducer, initialState)
	const cursorPosition = useCursor(state.buildState)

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
				if (state.buildState) {
					dispatch({
						type: 'buildState',
						position: cursorPosition
					})
					dispatch({ type: 'setInput', value: '' })
				} else if (
					state.buildTransition &&
					state.buildTransitionStates.length === 2
				) {
					dispatch({ type: 'buildTransition' })
					dispatch({ type: 'setInput', value: '' })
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

		function handleClick(e: MouseEvent) {
			const { target } = e
			if (
				!target ||
				!(target instanceof Element) ||
				target.id !== 'canvas'
			)
				return

			if (state.buildState) {
				dispatch({
					type: 'buildState',
					position: cursorPosition
				})
				dispatch({ type: 'setInput', value: '' })
			}
		}

		function handleContextMenu(e: MouseEvent) {
			e.preventDefault()
			dispatch({ type: 'deselect' })
		}

		document.addEventListener('click', handleClick)
		document.addEventListener('keydown', handleKey)
		document.addEventListener('contextmenu', handleContextMenu)
		return () => {
			document.removeEventListener('click', handleClick)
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
