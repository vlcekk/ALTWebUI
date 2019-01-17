import * as React from 'react'
const { createContext, useContext, useReducer, useEffect } = React

import { Actions, initialState, reducer, State } from '../state/canvas'
import { loadState } from '../state/persist'
import useCursor from './useCursor'

const context = createContext([
	initialState,
	() => {
		return
	}
] as [State, React.Dispatch<Actions>])

export const Provider: React.ComponentType = ({ children }) => {
	// const [state, dispatch] = useReducer(reducer, loadState() || initialState)
	const [state, dispatch] = useReducer(reducer, initialState)
	const cursorPosition = useCursor(state.buildState)

	useEffect(() => {
		const handleKey = (e: KeyboardEvent) => {
			if (e.key === 'Delete') {
				if (state.selectedState) {
					dispatch(Actions.removeState())
				} else if (state.selectedTransition) {
					dispatch(Actions.removeTransition())
				}
			} else if (e.key === 'Escape') {
				dispatch({ type: 'deselect' })
			} else if (e.key === 'Enter') {
				if (state.buildState) {
					dispatch(
						Actions.buildState({
							x: cursorPosition.x - 50,
							y: cursorPosition.y - 50
						})
					)
				} else if (
					state.buildTransition &&
					state.buildTransitionStates.length === 2
				) {
					dispatch(Actions.buildTransition())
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
				dispatch(Actions.toggleBuildState())
			} else if (e.key === 't') {
				if (
					state.selectedState ||
					state.selectedTransition ||
					state.buildState ||
					state.buildTransition
				)
					return
				e.preventDefault()
				dispatch(Actions.toggleBuildTransition())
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
				dispatch(
					Actions.buildState({
						x: cursorPosition.x - 50,
						y: cursorPosition.y - 50
					})
				)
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
