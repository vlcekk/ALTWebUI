import * as React from 'react'

import Position, { snap, add, modX } from '../interfaces/Position'
import { MouseMode } from '../reducers/toolbar'

const GRID_SIZE = 25

const cursorPositionOnCanvas = (
	canvasRef: React.RefObject<SVGSVGElement>,
	clientX: number,
	clientY: number
): Position => {
	if (!canvasRef.current) return { x: 0, y: 0 }

	const point = canvasRef.current.createSVGPoint()

	point.x = clientX
	point.y = clientY

	return point.matrixTransform(canvasRef.current.getScreenCTM()?.inverse())
}

/**
 * Current cursor position on document
 * Snappes to grid and uses mouse modes
 *
 * @param {boolean} shouldMove
 * @returns {Position}
 */
const useCursor = (
	canvasRef: React.RefObject<SVGSVGElement>,
	shouldMove: boolean,
	mouseMode: MouseMode,
	gridOn: boolean,
	scale: number,
	offset: Position
): Position => {
	const [position, setPosition] = React.useState<Position>(
		cursorPositionOnCanvas(
			canvasRef,
			window.clientX,
			window.clientY
		)
	)

	// Calculates current mouse position
	const onSetPosition = React.useCallback(
		(e: MouseEvent) => {
			if (!canvasRef.current) return

			let current = cursorPositionOnCanvas(
				canvasRef,
				e.clientX,
				e.clientY
			)
			// Can move only horizontally or vertically
			if (mouseMode === 'horizontal') current.x = e.clientX
			else if (mouseMode === 'vertical') current.y = e.clientY

			// Snap to grid
			if (gridOn) {
				current = add(
					snap(current, GRID_SIZE * scale),
					modX(offset, GRID_SIZE * scale)
				)
			}

			setPosition(current)
		},
		[canvasRef, mouseMode, gridOn, scale, offset]
	)

	React.useLayoutEffect(() => {
		// Update only when should move
		if (!shouldMove) return

		// Initial position
		let current = position
		if (gridOn) {
			current = snap(current, GRID_SIZE)
		}
		setPosition(current)
		// Use handler for move event

		canvasRef?.current?.addEventListener('mousemove', onSetPosition)
		return () => {
			canvasRef?.current?.removeEventListener('mousemove', onSetPosition)
		}
	}, [canvasRef, onSetPosition, shouldMove, gridOn])

	return position
}

export default useCursor
