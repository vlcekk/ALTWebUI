import * as React from 'react'
import { useSelector } from 'react-redux'

import useCursor from '../hooks/useCursor'
import Position, { round, normalize } from '../interfaces/Position'
import { State as ReduxState } from '../reducers'
import { MouseMode } from '../reducers/toolbar'

/**
 * Cursor position relative to application scale and offset
 *
 * @param {boolean} allowChange
 * @returns {Position}
 */

 // TODO create useStatePosition and useCanvasPosition
const usePosition = (
	allowChange: boolean,
	mouseMode: MouseMode,
	gridOn: boolean,
	scale: number,
	offset: Position
): Position => {
	const update = allowChange
	// Get cursor position if the indicator is true
	const cursor = useCursor(update, mouseMode, gridOn, scale, offset)
	const [position, setPosition] = React.useState<Position>(cursor)

	React.useLayoutEffect(() => {
		if (!update) return

		// Normalize the cursor position
		setPosition(normalize(cursor, offset, scale))
	}, [update, cursor, scale, offset])

	return round(position)
}

export default usePosition
