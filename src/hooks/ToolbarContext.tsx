import * as React from 'react'

import { Actions, initialState, reducer, State } from '../state/toolbar'

const ToolbarContext = React.createContext([
	initialState,
	() => {
		return
	}
] as [State, React.Dispatch<Actions>])

export const Provider: React.ComponentType = ({ children }) => {
	const [state, dispatch] = React.useReducer(reducer, initialState)

	return (
		<ToolbarContext.Provider value={[state, dispatch]}>
			{children}
		</ToolbarContext.Provider>
	)
}

export default ToolbarContext
