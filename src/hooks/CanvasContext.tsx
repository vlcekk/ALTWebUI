import * as React from 'react'

import { Actions, initialState, reducer, State } from '../state/canvas'

const CanvasContext = React.createContext([
	initialState,
	() => {
		return
	}
] as [State, React.Dispatch<Actions>])

export const Provider: React.ComponentType = ({ children }) => {
	const [state, dispatch] = React.useReducer(reducer, initialState)

	return (
		<CanvasContext.Provider value={[state, dispatch]}>
			{children}
		</CanvasContext.Provider>
	)
}

export default CanvasContext
