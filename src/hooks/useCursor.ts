import * as React from 'react'

import Position from '../interfaces/Position'

export default function useCursor(shouldMove: boolean): Position {
	const [position, setPosition] = React.useState<Position>({
		x: window.clientX,
		y: window.clientY
	})

	const handleSetPosition = React.useCallback((e: MouseEvent) => {
		const x = e.clientX
		const y = e.clientY
		setPosition({ x, y })
	}, [])

	React.useLayoutEffect(() => {
		if (!shouldMove) return

		setPosition({ x: window.clientX, y: window.clientY })

		document.addEventListener('mousemove', handleSetPosition)
		return () => {
			document.removeEventListener('mousemove', handleSetPosition)
		}
	}, [shouldMove])

	return position
}
