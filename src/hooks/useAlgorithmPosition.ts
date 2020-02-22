import React from 'react'
import { useSelector } from 'react-redux'

import usePosition from './usePosition'
import { ReduxState } from '../reducers'
import Position from '../interfaces/Position'


const useStatePosition = (
	canvas: React.RefObject<SVGSVGElement>,
	allowChange: boolean,
	initialPosition?: Position
) => {
	const { mouseMode, grid, scale, offset } = useSelector(
		(state: ReduxState) => ({
			mouseMode: state.toolbar.mouseMode,
			grid: state.toolbar.grid,
			scale: state.algorithmCanvas.scale,
			offset: state.algorithmCanvas.offset
		})
	)

	return usePosition(canvas, allowChange, mouseMode, grid, scale, offset, initialPosition)
}

export default useStatePosition
