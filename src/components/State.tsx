import * as React from 'react'

import { Position } from './Canvas'
import useCanvas from '../hooks/useCanvas'
import useCursor from '../hooks/useCursor'
import useDrag from '../hooks/useDrag'

// type Status = 'placed' | 'selected' | 'created'
type Variant = 'default' | 'disabled'

interface Props {
	id: string
	initialPosition: Position
	name?: string
	variant?: Variant
}

function State(props: Props) {
	const { id, initialPosition, name, variant } = props
	const [state, dispatch] = useCanvas()
	const [isDragging, setDragging] = useDrag()
	const cursorPosition = useCursor(isDragging, initialPosition)
	const selected = state.selectedState === id
	const selectedAsTransition = state.buildTransitionStates.includes(id)

	let position = cursorPosition
	if (variant === 'disabled') {
		position = initialPosition
	}

	function handleClick() {
		if (variant === 'disabled') return
		if (state.buildTransition) {
			dispatch({ type: 'setBuildTransitionState', id })
		} else {
			dispatch({ type: 'selectState', id })
		}
	}

	function handleMouseDown(e: React.MouseEvent<SVGRectElement>) {
		if (variant === 'disabled') return
		setDragging(true)
	}

	let width = 100
	const ell = document.getElementById(id + 'text')
	if (ell) {
		width = ell.getBoundingClientRect().width + 20
	}

	return (
		<g id={id + 'g'}>
			<rect
				id={id}
				className="State"
				width={width}
				height={100}
				x={position.x}
				y={position.y}
				rx={10}
				ry={10}
				fill="white"
				stroke={
					selected ? 'blue' : selectedAsTransition ? 'green' : '#aaa'
				}
				strokeWidth={2}
				onClick={handleClick}
				onMouseDown={handleMouseDown}
			/>
			<text
				id={id + 'text'}
				fill="black"
				fontFamily="Roboto"
				x={position.x + 8}
				y={position.y + 24}
				fontSize={20}
			>
				{name}
			</text>
		</g>
	)
}

export default State
