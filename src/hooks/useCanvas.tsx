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
		if (!state.selectedState) return

		const handleKey = (e: KeyboardEvent) => {
			if (e.key === 'Delete') {
				const el = document.getElementById(state.selectedState + 'g')!
				el.parentNode!.removeChild(el)
			} else if (e.key === 'Escape') {
				dispatch({ type: 'selectState', id: '' })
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
