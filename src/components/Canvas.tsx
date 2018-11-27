import * as React from 'react'
import { useState } from 'react'

import useCanvas from '../hooks/useCanvas'
import useCursor from '../hooks/useCursor'
import { Position } from '../interfaces/Position'
import State from './State'
import Transition from './Transition'

export const id = 'canvas'

function Canvas() {
	const [state, dispatch] = useCanvas()
	const cursorPosition = useCursor(state.buildState)
	const [currentPosition, setCurrentPosition] = useState<Position>({
		x: 0,
		y: 0
	})

	function handleMove(e: React.MouseEvent<SVGSVGElement>) {
		setCurrentPosition(cursorPosition)
	}

	function handleMouseDown(e: React.MouseEvent<SVGSVGElement>) {
		e.stopPropagation()
	}

	function handleClick(e: React.MouseEvent<SVGSVGElement>) {
		if (state.buildState) {
			dispatch({
				type: 'buildState',
				position: cursorPosition
			})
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
					data={{
						id: 'transition',
						name: state.input || 'Transition',
						startState: state.buildTransitionStates[0],
						endState: state.buildTransitionStates[1]
					}}
					variant="disabled"
				/>
			)}
			{Object.values(state.transitions).map(t => (
				<Transition key={t.id} data={t} />
			))}
			{state.buildState && (
				<State
					key="state"
					data={{
						id: 'state',
						name: state.input || 'State',
						position: currentPosition
					}}
					variant="disabled"
				/>
			)}
			{Object.values(state.states).map(s => (
				<State key={s.id} data={s} />
			))}
			{/* </g> */}
			<marker
				id="arrowHead"
				orient="auto"
				markerWidth="8"
				markerHeight="16"
				refX="8"
				refY="8"
			>
				<path d="M0,0 V16 L8,8 Z" fill="#aaa" />
			</marker>
		</svg>
	)
}

export default Canvas
