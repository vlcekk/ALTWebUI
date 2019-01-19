import * as React from 'react'

import { Actions, initialState, reducer, State } from '../state/data'

const DataContext = React.createContext([
	initialState,
	() => {
		return
	}
] as [State, React.Dispatch<Actions>])

export const Provider: React.ComponentType = ({ children }) => {
	const [state, dispatch] = React.useReducer(reducer, initialState)

	return (
		<DataContext.Provider value={[state, dispatch]}>
			{children}
		</DataContext.Provider>
	)
}

export default DataContext
