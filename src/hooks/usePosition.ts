import * as React from 'react'

import useCursor from '../hooks/useCursor'
import Position, { round, normalize } from '../interfaces/Position'
import { MouseMode } from '../reducers/toolbar'

/**
 * Cursor position relative to application scale and offset
 *
 * @param {boolean} allowChange
 * @returns {Position}
 */

// TODO create useStatePosition and useCanvasPosition
const usePosition = (
	canvas: React.RefObject<SVGSVGElement>,
	allowChange: boolean,
	mouseMode: MouseMode,
	gridOn: boolean,
	scale: number,
	offset: Position,
	initialPosition?: Position
): Position => {
	const update = allowChange
	// Get cursor position if the indicator is true
	const cursor = useCursor(
		canvas,
		update,
		mouseMode,
		gridOn,
		scale,
		offset,
		initialPosition
	)
	const [position, setPosition] = React.useState<Position>(cursor)

	React.useLayoutEffect(() => {
		// Normalize the cursor position
		setPosition(normalize(cursor, offset, scale))
	}, [update, cursor, scale, offset])

	return round(position)
}

export default usePosition
