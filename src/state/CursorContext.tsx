import * as React from 'react'
import { createContext, useState } from 'react'

interface Position {
	x: number
	y: number
}

interface ICursorContext {
	position: Position
	setPosition: React.Dispatch<React.SetStateAction<Position>>
}

export const CursorContext = createContext<ICursorContext | null>(null)

interface Provider {
	children: JSX.Element
}

export default function ContextProvider({ children }: Provider) {
	const [position, setPosition] = useState<Position>({ x: 0, y: 0 })

	const context: ICursorContext = {
		position,
		setPosition
	}

	return (
		<CursorContext.Provider value={context}>
			{children}
		</CursorContext.Provider>
	)
}
