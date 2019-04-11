import * as React from 'react'
import { useDispatch, useMappedState } from 'redux-react-hook'

import Position from '../interfaces/Position'
import IState from '../interfaces/State'
import { State as ReduxState } from '../reducers'

export default function usePosition(
	allowChange: boolean,
	onUpdate: (state: Partial<IState>) => any
): void {
	const dispatch = useDispatch()
	const mapState = React.useCallback(
		(state: ReduxState) => ({
			cursor: state.canvas.cursor,
			offset: state.canvas.offset,
			scale: state.canvas.scale,
			cursorMode: state.canvas.cursorMode
		}),
		[]
	)
	const { cursor, offset, scale, cursorMode } = useMappedState(mapState)

	React.useLayoutEffect(() => {
		if (!allowChange || cursorMode !== 'select') return

		const position: Position = {
			x: (1 / scale) * (cursor.x - offset.x),
			y: (1 / scale) * (cursor.y - offset.y)
		}
		dispatch(onUpdate({ position }))
	}, [cursorMode, cursor, allowChange])
}
