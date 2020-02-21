import * as React from 'react'

import { toPosition, add } from '../interfaces/Position'
import Position from '../interfaces/Position'
import { CursorMode } from '../interfaces/Canvas'
import throttle from '../utils/throttle'

/**
 * Handles SVG canvas zoom, move and cursor modes
 *
 */
const useCanvas = (
	canvasRef: React.RefObject<SVGSVGElement>,
	offset: Position,
	cursorMode: CursorMode,
	setOffset: (offset: Position) => any,
	setZoom: (factor: number, to?: Position) => any
) => {
	const [isMoving, setMoving] = React.useState(false)

	// Handles moving offset
	const handleSetPosition = React.useCallback(
		(e: MouseEvent) => {
			if (isMoving) {
				const mouse = toPosition(e.movementX, e.movementY)
				setOffset(add(offset, mouse))
			}
		},
		[setOffset, isMoving, offset]
	)

	// Decides when moving is allowed
	const handleSetMoving = React.useCallback(
		(e: MouseEvent) => {
			// Move on middle mouse or left mouse when in move mode
			if (e.which === 2 || (cursorMode === 'move' && e.which === 1)) {
				setMoving(true)
			}
		},
		[cursorMode]
	)

	const handleUnsetMoving = React.useCallback((e: MouseEvent) => {
		setMoving(false)
	}, [])

	// Zoom on mouse position
	const handleWheel = React.useCallback(
		throttle(50, (e: WheelEvent) => {
			const mouse = toPosition(e.clientX, e.clientY)
			const factor = 0.1 * Math.sign(e.deltaY)

			setZoom(factor, mouse)
		}),
		[setZoom]
	)

	React.useLayoutEffect(() => {
		const canvas = canvasRef.current

		if (canvas) {
			canvas.addEventListener('mousemove', handleSetPosition)
			canvas.addEventListener('mousedown', handleSetMoving)
			canvas.addEventListener('mouseup', handleUnsetMoving)
			canvas.addEventListener('wheel', handleWheel)
		}

		return () => {
			if (canvas) {
				canvas.removeEventListener('mousemove', handleSetPosition)
				canvas.removeEventListener('mousedown', handleSetMoving)
				canvas.removeEventListener('mouseup', handleUnsetMoving)
				canvas.removeEventListener('wheel', handleWheel)
			}
		}
	}, [
		canvasRef,
		handleSetPosition,
		handleSetMoving,
		handleUnsetMoving,
		handleWheel
	])
}

export default useCanvas
