import * as React from 'react'
import { useActions, useSelector } from 'react-redux'

import { toPosition, add } from '../interfaces/Position'
import { Actions, State } from '../reducers'

export default function useCanvas(): void {
	const [isMoving, setMoving] = React.useState(false)
	const actions = useActions(Actions, [])

	const { offset, cursorMode } = useSelector(
		(state: State) => ({
			offset: state.canvas.offset,
			cursorMode: state.canvas.cursorMode
		}),
		[]
	)

	const handleSetPosition = React.useCallback(
		(e: MouseEvent) => {
			if (isMoving) {
				const mouse = toPosition(e.movementX, e.movementY)
				actions.setOffset(add(offset, mouse))
			}
		},
		[actions, isMoving, offset]
	)

	const handleSetMoving = React.useCallback(
		(e: MouseEvent) => {
			if (e.which === 2 || (cursorMode === 'move' && e.which === 1)) {
				setMoving(true)
			}
		},
		[cursorMode]
	)

	const handleUnsetMoving = React.useCallback((e: MouseEvent) => {
		setMoving(false)
	}, [])

	const handleWheel = React.useCallback(
		(e: WheelEvent) => {
			const mouse = toPosition(e.clientX, e.clientY)
			const factor = 0.05 * Math.sign(e.deltaY)

			actions.zoom(factor, mouse)
		},
		[actions]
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
