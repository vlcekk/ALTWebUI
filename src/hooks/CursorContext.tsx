import * as React from 'react'

import Position from '../interfaces/Position'

const defaultPosition: Position = { x: 0, y: 0 }
const CursorContext = React.createContext(defaultPosition)

export const Provider: React.ComponentType = ({ children }) => {
	const [position, setPosition] = React.useState(defaultPosition)

	React.useEffect(() => {
		function handleSetPosition(e: MouseEvent) {
			const x = e.pageX
			const y = e.pageY

			setPosition({ x, y })
		}

		document.addEventListener('mousemove', handleSetPosition)
		return () => {
			document.removeEventListener('mousemove', handleSetPosition)
		}
	})

	return (
		<CursorContext.Provider value={position}>
			{children}
		</CursorContext.Provider>
	)
}

export default CursorContext
