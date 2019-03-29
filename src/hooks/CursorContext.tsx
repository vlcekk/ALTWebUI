import * as React from 'react'

import Position from '../interfaces/Position'

const defaultState: { position: Position; offset: Position; scale: number } = {
	position: { x: 0, y: 0 },
	offset: { x: 0, y: 0 },
	scale: 0
}
const CursorContext = React.createContext(defaultState)

export const Provider: React.ComponentType = ({ children }) => {
	const [position, setPosition] = React.useState({ x: 0, y: 0 })
	const [offset, setOffset] = React.useState({ x: 0, y: 0 })
	const [scale, setScale] = React.useState(1)
	const [isMoving, setMoving] = React.useState(false)

	React.useEffect(() => {
		function handleSetPosition(e: MouseEvent) {
			if (isMoving) {
				const x = e.movementX
				const y = e.movementY
				setOffset({ x: x + offset.x, y: y + offset.y })
			} else {
				const x = e.pageX
				const y = e.pageY
				setPosition({ x, y })
			}
		}

		function handleSetMoving(e: MouseEvent) {
			if (e.which === 2) {
				setMoving(true)
			}
		}

		function handleUnsetMoving(e: MouseEvent) {
			if (e.which === 2) {
				setMoving(false)
			}
		}

		function handleWheel(e: WheelEvent) {
			setScale(scale + (5 * Math.sign(e.deltaY)) / 100)
		}

		document.addEventListener('mousemove', handleSetPosition)
		document.addEventListener('mousedown', handleSetMoving)
		document.addEventListener('mouseup', handleUnsetMoving)
		document.addEventListener('wheel', handleWheel)
		return () => {
			document.removeEventListener('mousemove', handleSetPosition)
			document.removeEventListener('mousedown', handleSetMoving)
			document.removeEventListener('mouseup', handleUnsetMoving)
			document.removeEventListener('wheel', handleWheel)
		}
	})

	return (
		<CursorContext.Provider value={{ position, offset, scale }}>
			{children}
		</CursorContext.Provider>
	)
}

export default CursorContext
