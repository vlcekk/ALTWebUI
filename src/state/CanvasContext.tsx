import * as React from 'react'
import { createContext, useState } from 'react'

interface Position {
	x: number
	y: number
}

interface ICanvasContext {
	selectedStates: string[]
	selectState: (id?: string) => void
	position: Position
	setPosition: React.Dispatch<React.SetStateAction<Position>>
}

export const CanvasContext = createContext<ICanvasContext | null>(null)

interface Provider {
	children: JSX.Element
}

export default function ContextProvider({ children }: Provider) {
	const [states, setStates] = useState<string[]>([])
	const [position, setPosition] = useState<Position>({ x: 0, y: 0 })

	function handleSelectStates(id: string) {
		if (states.includes(id)) {
			setStates(states.filter(s => s !== id))
		} else if (states.length < 2) {
			setStates([...states, id])
		} else {
			setStates([states.pop()!, id])
		}
	}

	const context: ICanvasContext = {
		selectedStates: states,
		selectState: handleSelectStates,
		position,
		setPosition
	}

	return (
		<CanvasContext.Provider value={context}>
			{children}
		</CanvasContext.Provider>
	)
}
