import * as React from 'react'
import { useSelector } from 'react-redux'

import useCursor from '../hooks/useCursor'
import Position, { round, normalize } from '../interfaces/Position'
import { State as ReduxState } from '../reducers'

export default function usePosition(allowChange: boolean): Position {
	const { offset, scale } = useSelector(
		(state: ReduxState) => ({
			offset: state.canvas.offset,
			scale: state.canvas.scale
		}),
		[]
	)
	const update = allowChange
	const cursor = useCursor(update)
	const [position, setPosition] = React.useState<Position>(cursor)

	React.useLayoutEffect(() => {
		if (!update) return

		setPosition(normalize(cursor, offset, scale))
	}, [update, cursor, scale, offset])

	return round(position)
}
