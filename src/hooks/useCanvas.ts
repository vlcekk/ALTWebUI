import * as React from 'react'
import { useDispatch, useMappedState } from 'redux-react-hook'

import Position from '../interfaces/Position'
import { Actions, State } from '../reducers'

export default function useCanvas(): void {
	const [isMoving, setMoving] = React.useState(false)
	const dispatch = useDispatch()

	const mapState = React.useCallback(
		(state: State) => ({
			offset: state.canvas.offset,
			scale: state.canvas.scale,
			cursorMode: state.canvas.cursorMode
		}),
		[]
	)

	const { offset, scale, cursorMode } = useMappedState(mapState)

	const handleSetPosition = React.useCallback(
		(e: MouseEvent) => {
			if (isMoving) {
				const x = e.movementX
				const y = e.movementY
				dispatch(
					Actions.setOffset({
						x: offset.x + x,
						y: offset.y + y
					})
				)
			}
		},
		[isMoving, offset]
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
			const mouse: Position = { x: e.clientX, y: e.clientY }
			const factor = 0.05 * Math.sign(e.deltaY)

			dispatch(Actions.zoom(factor, mouse))
		},
		[offset, scale]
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
