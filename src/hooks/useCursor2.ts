import * as React from 'react'
import { useDispatch, useMappedState } from 'redux-react-hook'

import Position from '../interfaces/Position'
import { Actions, State } from '../reducers'

export default function useCursor(shouldMove: boolean): Position {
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
	const { cursor, offset, scale } = useMappedState(mapState)
	const [isMoving, setMoving] = React.useState(false)
	const [position, setPosition] = React.useState<Position>(cursor)

	React.useLayoutEffect(() => {
		if (!shouldMove) return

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

	return position
}
