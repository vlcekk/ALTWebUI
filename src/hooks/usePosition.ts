import * as React from 'react'
import { useMappedState } from 'redux-react-hook'

import useCursor from '../hooks/useCursor'
import Position, { round } from '../interfaces/Position'
import { State as ReduxState } from '../reducers'

export default function usePosition(allowChange: boolean): Position {
	const mapState = React.useCallback(
		(state: ReduxState) => ({
			offset: state.canvas.offset,
			scale: state.canvas.scale,
			cursorMode: state.canvas.cursorMode
		}),
		[]
	)
	const { offset, scale, cursorMode } = useMappedState(mapState)
	const update = allowChange && cursorMode === 'select'
	const cursor = useCursor(update)
	const [position, setPosition] = React.useState<Position>(cursor)

	React.useLayoutEffect(() => {
		if (!update) return

		setPosition({
			x: (1 / scale) * (cursor.x - offset.x),
			y: (1 / scale) * (cursor.y - offset.y)
		})
	}, [update, cursor, scale, offset])

	return round(position)
}
