import * as React from 'react'
import { useMappedState } from 'redux-react-hook'

import Position from '../interfaces/Position'
import { State as ReduxState } from '../reducers'

export default function useCursor(shouldMove: boolean): Position {
	const mapState = React.useCallback(
		(state: ReduxState) => ({
			mouseMode: state.toolbar.mouseMode
		}),
		[]
	)
	const { mouseMode } = useMappedState(mapState)
	const [position, setPosition] = React.useState<Position>({
		x: window.clientX,
		y: window.clientY
	})

	const handleSetPosition = React.useCallback(
		(original: Position) => (e: MouseEvent) => {
			let current = { x: original.x, y: original.y }
			if (mouseMode === 'horizontal') {
				current.x = e.clientX
			} else if (mouseMode === 'vertical') {
				current.y = e.clientY
			} else {
				current = { x: e.clientX, y: e.clientY }
			}
			setPosition(current)
		},
		[mouseMode]
	)

	React.useLayoutEffect(() => {
		if (!shouldMove) return

		const current: Position = {
			x: window.clientX,
			y: window.clientY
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
