import * as React from 'react'
import { useDispatch, useMappedState } from 'redux-react-hook'

import { Actions, State } from '../reducers'

export default function useCursor(): void {
	const [isMoving, setMoving] = React.useState(false)
	const dispatch = useDispatch()

	const mapState = React.useCallback(
		(state: State) => ({
			cursor: state.canvas.cursor,
			offset: state.canvas.offset,
			scale: state.canvas.scale,
			cursorMode: state.canvas.cursorMode
		}),
		[]
	)

	const { offset, scale, cursorMode } = useMappedState(mapState)

	React.useEffect(() => {
		function handleSetPosition(e: MouseEvent) {
			if (isMoving) {
				const x = e.movementX
				const y = e.movementY
				dispatch(
					Actions.setOffset({
						x: offset.x + x,
						y: offset.y + y
					})
				)
			} else {
				const x = e.pageX
				const y = e.pageY
				dispatch(Actions.setCursor({ x, y }))
			}
		}

		function handleSetMoving(e: MouseEvent) {
			if (e.which === 2 || (cursorMode === 'move' && e.which === 1)) {
				setMoving(true)
			}
		}

		function handleUnsetMoving(e: MouseEvent) {
			setMoving(false)
		}

		function handleWheel(e: WheelEvent) {
			dispatch(Actions.setScale(scale + (5 * Math.sign(e.deltaY)) / 100))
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
}
