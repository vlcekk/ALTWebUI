import * as React from 'react'
import { createContext, useState, useEffect } from 'react'

interface Position {
	x: number
	y: number
}

interface ICanvasContext {
	selectedStates: string[]
	selectState: (id?: string) => void
	position: Position
	setPosition: React.Dispatch<React.SetStateAction<Position>>
	scale: string
	handleSetScale: (amount: number) => void
	text: string
	setText: React.Dispatch<React.SetStateAction<string>>
}

export const CanvasContext = createContext<ICanvasContext | null>(null)

interface Provider {
	children: JSX.Element[] | JSX.Element
}

export default function ContextProvider({ children }: Provider) {
	const [states, setStates] = useState<string[]>([])
	const [position, setPosition] = useState<Position>({ x: 0, y: 0 })
	const [offsetX, setOffsetX] = useState(0)
	const [offsetY, setOffsetY] = useState(0)
	const [zoom, setZoom] = useState(1)
	const [text, setText] = useState('')

	useEffect(() => {
		const handleDelete = (e: KeyboardEvent) => {
			console.log(e)
			if (e.key !== 'Delete') return

			states.forEach(s => {
				const el = document.getElementById(s)!
				el.parentNode!.removeChild(el)
			})
		}

		document.addEventListener('keypress', handleDelete)
		return () => {
			document.removeEventListener('keypress', handleDelete)
		}
	})

	function handleSelectStates(id: string) {
		if (states.includes(id)) {
			setStates(states.filter(s => s !== id))
		} else if (states.length < 2) {
			setStates([...states, id])
		} else {
			setStates([states.pop()!, id])
		}
	}

	function handleSetScale(amount: number) {
		const newZoom = zoom + amount
		setOffsetX((offsetX * newZoom) / zoom)
		setOffsetY((offsetY * newZoom) / zoom)
		setZoom(newZoom)
	}

	const scale = `translate(${offsetX}, ${offsetY}) scale(${zoom})`

	const context: ICanvasContext = {
		selectedStates: states,
		selectState: handleSelectStates,
		position,
		setPosition,
		scale,
		handleSetScale,
		text,
		setText
	}

	return (
		<CanvasContext.Provider value={context}>
			{children}
		</CanvasContext.Provider>
	)
}
