import { useState, useEffect } from 'react'
import { Position } from '../interfaces/Position'

export default function useCursor(
	trigger?: boolean,
	initialPosition?: Position
) {
	const [position, setPosition] = useState<Position>(
		initialPosition || { x: 0, y: 0 }
	)

	useEffect(() => {
		if (trigger !== undefined && trigger === false) return

		const handleSetPosition = (e: MouseEvent) => {
			const x = e.offsetX
			const y = e.offsetY

			setPosition({ x, y })
		}

		document.addEventListener('mousemove', handleSetPosition)
		return () => {
			document.removeEventListener('mousemove', handleSetPosition)
		}
	})

	return position
}
