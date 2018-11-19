import * as React from 'react'
import { createContext, useState, useEffect } from 'react'

interface Position {
	x: number
	y: number
}

interface ICanvasContext {
	selectedStates: string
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
	const [selectedState, setSelectedState] = useState<string>('')
	const [position, setPosition] = useState<Position>({ x: 0, y: 0 })
	const [offsetX, setOffsetX] = useState(0)
	const [offsetY, setOffsetY] = useState(0)
	const [zoom, setZoom] = useState(1)
	const [text, setText] = useState('')

	useEffect(() => {
		if (!selectedState) return

		const handleKey = (e: KeyboardEvent) => {
			if (e.key === 'Delete') {
				const el = document.getElementById(selectedState + 'g')!
				el.parentNode!.removeChild(el)
			} else if (e.key === 'Escape') {
				handleSelectStates('')
			}
		}

		document.addEventListener('keydown', handleKey)
		return () => {
			document.removeEventListener('keydown', handleKey)
		}
	})

	function handleSelectStates(id: string) {
		if (selectedState === id) {
			setSelectedState('')
			setText('')
		} else {
			setSelectedState(id)
			const el = document.getElementById(id + 'text')
			if (el) {
				setText(el.innerHTML)
			} else {
				setText('')
			}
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
		selectedStates: selectedState,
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
