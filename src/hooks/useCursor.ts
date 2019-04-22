import * as React from 'react'
import { useMappedState } from 'redux-react-hook'

import Position, { toPosition } from '../interfaces/Position'
import { State as ReduxState } from '../reducers'

const GRID_SIZE = 25

const roundPosition = (position: Position) => ({
	x: Math.round(position.x / GRID_SIZE) * GRID_SIZE,
	y: Math.round(position.y / GRID_SIZE) * GRID_SIZE
})

export default function useCursor(shouldMove: boolean): Position {
	const mapState = React.useCallback(
		(state: ReduxState) => ({
			mouseMode: state.toolbar.mouseMode,
			gridOn: state.toolbar.grid
		}),
		[]
	)
	const { mouseMode, gridOn } = useMappedState(mapState)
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
				current = roundPosition(current)
			}

			setPosition(current)
		},
		[mouseMode, gridOn]
	)

	React.useLayoutEffect(() => {
		if (!shouldMove) return

		let current = toPosition(window.clientX, window.clientY)
		if (gridOn) {
			current = roundPosition(current)
		}
		setPosition(current)
		const onSetPosition = handleSetPosition(current)

		document.addEventListener('mousemove', onSetPosition)
		return () => {
			document.removeEventListener('mousemove', onSetPosition)
		}
	}, [handleSetPosition, shouldMove])

	return position
}
