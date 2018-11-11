import * as React from 'react'
import { useState, useContext, useEffect } from 'react'

import { Position } from './Canvas'
import { CanvasContext } from '../state/CanvasContext'

type Status = 'initial' | 'idle' | 'drag'

interface Props {
	id: string
	initialPosition: Position
	initialStatus: Status
}

function State(props: Props) {
	const { id, initialPosition, initialStatus } = props
	const context = useContext(CanvasContext)!
	const [position, setPosition] = useState(initialPosition)
	const [status, setStatus] = useState(initialStatus)

	useEffect(
		() => {
			setPosition(initialPosition)
		},
		[initialPosition]
	)

	const selected = status !== 'initial' && context.selectedStates.includes(id)

	function handleClick() {
		if (status === 'idle') {
			context.selectState(id)
		}
	}

	function handleMouseDown(e: React.MouseEvent<SVGCircleElement>) {
		setStatus('drag')
	}

	function handleMouseUp(e: React.MouseEvent<SVGCircleElement>) {
		setStatus('idle')
	}

	function handleMouseMove() {
		if (status === 'drag') {
			setPosition(context.position)
		}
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
			onMouseUp={handleMouseUp}
			onMouseMove={handleMouseMove}
		/>
	)
}

export default State
