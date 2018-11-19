import * as React from 'react'
import { createContext, useState } from 'react'

interface IToolbarContext {
	stateSelected: boolean
	handleStateSelectedToggle: (value?: boolean) => void
	transitionSelected: boolean
	handleTransitionSelectedToggle: (value?: boolean) => void
}

export const ToolbarContext = createContext<IToolbarContext | null>(null)

interface Provider {
	children: JSX.Element
}

export default function ContextProvider({ children }: Provider) {
	const [stateSelected, setStateSelected] = useState(false)
	const [transitionSelected, setTransitionSelected] = useState(false)

	function handleStateSelectedToggle(value?: boolean) {
		if (value) {
			setStateSelected(value)
		} else {
			setStateSelected(!stateSelected)
		}
	}

	function handleTransitionSelectedToggle(value?: boolean) {
		if (value) {
			setTransitionSelected(value)
		} else {
			setTransitionSelected(!transitionSelected)
		}
	}

	const context = {
		stateSelected,
		handleStateSelectedToggle,
		transitionSelected,
		handleTransitionSelectedToggle
	}

	return (
		<ToolbarContext.Provider value={context}>
			{children}
		</ToolbarContext.Provider>
	)
}
