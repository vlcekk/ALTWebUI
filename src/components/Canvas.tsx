import * as React from 'react'
import { useState } from 'react'
import * as uuid from 'uuid'

import useCanvas from '../hooks/useCanvas'
import useCursor from '../hooks/useCursor'
import State from './State'
import Transition from './Transition'

export interface Position {
	x: number
	y: number
}

export const id = 'canvas'

function isInRect(position: Position, rect: ClientRect | DOMRect) {
	return position.x > rect.left &&
		position.x < rect.left + rect.width &&
		position.y > rect.top &&
		position.y < rect.top + rect.height
		? true
		: false
}

function Canvas() {
	const [state, dispatch] = useCanvas()
	const [states, setStates] = useState<JSX.Element[]>([])
	const cursorPosition = useCursor(state.buildState)
	const [isIn, setIsIn] = useState(false)
	const [currentPosition, setCurrentPosition] = useState<Position>({
		x: 0,
		y: 0
	})

	function handleMove(e: React.MouseEvent<SVGSVGElement>) {
		const rect = e.currentTarget.getBoundingClientRect()
		const position: Position = {
			x: e.clientX,
			y: e.clientY
		}

		setIsIn(isInRect(position, rect))

		setCurrentPosition(cursorPosition)
	}

	function handleMouseDown(e: React.MouseEvent<SVGSVGElement>) {
		e.stopPropagation()
	}

	function handleClick(e: React.MouseEvent<SVGSVGElement>) {
		if (state.buildState) {
			const stateId = uuid.v4()
			setStates([
				...states,
				<State
					key={stateId}
					id={stateId}
					initialPosition={cursorPosition}
					name={state.input || 'State'}
				/>
			])
			dispatch({ type: 'setInput', value: '' })
		}
	}

	function handleContextMenu(e: React.MouseEvent<SVGSVGElement>) {
		e.preventDefault()
		if (state.buildState) {
			dispatch({ type: 'setBuildState', value: false })
		} else if (state.buildTransition) {
			dispatch({ type: 'setBuildTransition', value: false })
		}
	}

	function handleWheel(e: React.WheelEvent<SVGSVGElement>) {
		// canvasContext.handleSetScale(e.deltaY / 1000)
	}

	const el1 = document.getElementById(
		state.buildTransitionStates[0]
	) as SVGRectElement | null

	const el2 = document.getElementById(
		state.buildTransitionStates[1]
	) as SVGRectElement | null

	return (
		<svg
			id={id}
			className="Canvas"
			onMouseDown={handleMouseDown}
			onMouseMove={handleMove}
			onClick={handleClick}
			onContextMenu={handleContextMenu}
			onWheel={handleWheel}
		>
			{/* <g transform={canvasContext.scale}> */}
			{state.buildTransition && state.buildTransitionStates.length === 2 && (
				<Transition
					id="transition"
					startPosition={{
						x: el1!.x.baseVal.value,
						y: el1!.y.baseVal.value
					}}
					endPosition={{
						x: el2!.x.baseVal.value,
						y: el2!.y.baseVal.value
					}}
					variant="disabled"
					name={state.input || 'Transition'}
				/>
			)}
			{Object.values(state.transitions).map(t => (
				<Transition
					key={t.id}
					id={t.id}
					name={t.name}
					startPosition={t.startPosition}
					endPosition={t.endPosition}
				/>
			))}
			{state.buildState && isIn && (
				<State
					key="state"
					id="state"
					initialPosition={currentPosition}
					variant="disabled"
					name={state.input || 'State'}
				/>
			)}
			{states}
			{/* </g> */}
		</svg>
	)
}

export default Canvas

// function useCursor(): Position {
// 	const [cursor, setCursor] = useState<Position>({ x: 0, y: 0 })

// 	useEffect(() => {
// 		document.addEventListener('mousemove', e =>
// 			setCursor({
// 				x: e.layerX,
// 				y: e.layerY
// 			})
// 		)

// 		return () => {
// 			document.removeEventListener('mousemove', e =>
// 				setCursor({
// 					x: e.layerX,
// 					y: e.layerY
// 				})
// 			)
// 		}
// 	})

// 	return cursor
// }
