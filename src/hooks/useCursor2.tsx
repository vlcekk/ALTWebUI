import * as React from 'react'
import { useDispatch, useMappedState } from 'redux-react-hook'

import Position from '../interfaces/Position'
import { Actions, State } from '../reducers'

export default function useCursor(shouldMove: boolean): Position {
	const [isMoving, setMoving] = React.useState(false)
	const [position, setPosition] = React.useState<Position>({ x: 0, y: 0 })
	const dispatch = useDispatch()

	const mapState = React.useCallback(
		(state: State) => ({
			cursor: state.canvas.cursor,
			offset: state.canvas.offset,
			scale: state.canvas.scale
		}),
		[]
	)

	const { cursor, offset, scale } = useMappedState(mapState)

	React.useLayoutEffect(() => {
		if (!shouldMove) return

		function handleSetPosition(e: MouseEvent) {
			if (isMoving) {
				const x = e.movementX
				const y = e.movementY
				console.log(x + offset.x)
				console.log(scale)
				console.log((x + offset.x) * scale)
				dispatch(
					Actions.setOffset({
						x: (x + offset.x) * scale,
						y: (y + offset.y) * scale
					})
				)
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
	}, [shouldMove])

	return position
}
