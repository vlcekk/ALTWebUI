import * as React from 'react'
import { useContext } from 'react'

import { Position } from './Canvas'
import { CanvasContext } from '../state/CanvasContext'
import useCursor from '../state/useCursor'
import useDrag from '../state/useDrag'

type Status = 'initial' | 'idle' | 'drag'

interface Props {
	id: string
	initialPosition: Position
	initialStatus: Status
}

function State(props: Props) {
	const { id, initialStatus, initialPosition } = props
	const context = useContext(CanvasContext)!
	const [isDragging, setDragging] = useDrag()
	const cursorPosition = useCursor(isDragging, initialPosition)
	const selected = context.selectedStates.includes(id)

	let position = cursorPosition
	if (initialStatus === 'initial') {
		position = initialPosition
	}

	function handleClick() {
		if (initialStatus === 'initial') return
		context.selectState(id)
	}

	function handleMouseDown(e: React.MouseEvent<SVGCircleElement>) {
		if (initialStatus === 'initial') return
		setDragging(true)
	}

	return (
		<circle
			id={id}
			className="State"
			r={50}
			cx={position.x}
			cy={position.y}
			fill="red"
			stroke={selected ? 'yellow' : ''}
			strokeWidth={4}
			onClick={handleClick}
			onMouseDown={handleMouseDown}
		/>
	)
}

export default State
