import * as React from 'react'
import { useSelector } from 'react-redux'

import Position, { toPosition, snap } from '../interfaces/Position'
import { State as ReduxState } from '../reducers'

const GRID_SIZE = 25

export default function useCursor(shouldMove: boolean): Position {
	const { mouseMode, gridOn } = useSelector(
		(state: ReduxState) => ({
			mouseMode: state.toolbar.mouseMode,
			gridOn: state.toolbar.grid
		}),
		[]
	)
	const [position, setPosition] = React.useState<Position>(
		toPosition(window.clientX, window.clientY)
	)

	const handleSetPosition = React.useCallback(
		(original: Position) => (e: MouseEvent) => {
			let current = toPosition(original.x, original.y)
			if (mouseMode === 'horizontal') {
				current.x = e.clientX
			} else if (mouseMode === 'vertical') {
				current.y = e.clientY
			} else {
				current = toPosition(e.clientX, e.clientY)
			}

			if (gridOn) {
				current = snap(current, GRID_SIZE)
			}

			setPosition(current)
		},
		[mouseMode, gridOn]
	)

	React.useLayoutEffect(() => {
		if (!shouldMove) return

		let current = toPosition(window.clientX, window.clientY)
		if (gridOn) {
			current = snap(current, GRID_SIZE)
		}
		setPosition(current)
		const onSetPosition = handleSetPosition(current)

		document.addEventListener('mousemove', onSetPosition)
		return () => {
			document.removeEventListener('mousemove', onSetPosition)
		}
	}, [handleSetPosition, shouldMove, gridOn])

	return position
}
