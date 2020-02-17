import * as React from 'react'
import { useSelector } from 'react-redux'

import { toPosition, add } from '../interfaces/Position'
import { ReduxState } from '../reducers'
import Position from '../interfaces/Position'
import { CursorMode } from '../interfaces/Canvas'

/**
 * Handles SVG canvas zoom, move and cursor modes
 *
 */
const useCanvas = (
	selector: (state: ReduxState) => { offset: Position; cursorMode: CursorMode },
	setOffset: (offset: Position) => any,
	setZoom: (factor: number, to?: Position) => any
) => {
	const [isMoving, setMoving] = React.useState(false)

	const { offset, cursorMode } = useSelector(selector)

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
		(e: WheelEvent) => {
			const mouse = toPosition(e.clientX, e.clientY)
			const factor = 0.05 * Math.sign(e.deltaY)

			setZoom(factor, mouse)
		},
		[setZoom]
	)

	React.useLayoutEffect(() => {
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
	}, [handleSetPosition, handleSetMoving, handleUnsetMoving, handleWheel])
}

export default useCanvas
