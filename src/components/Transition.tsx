import * as React from 'react'

import useCanvas from '../hooks/useCanvas'
import { Position } from '../interfaces/Position'
import ITransition from '../interfaces/Transition'

// type Status = 'placed' | 'selected' | 'created'
type Variant = 'default' | 'disabled'

interface Props {
	data: ITransition
	variant?: Variant
}

function Transition(props: Props) {
	const { data, variant } = props
	const [state, dispatch] = useCanvas()
	const selected = state.selectedTransition === data.id

	function handleClick() {
		if (variant === 'disabled') return
		if (state.buildTransition) {
			dispatch({ type: 'setBuildTransitionState', id: data.id })
		} else {
			dispatch({ type: 'selectTransition', id: data.id })
		}
	}

	const startPosition = state.states[data.startState].position
	const endPosition = state.states[data.endState].position

	const path = `M ${startPosition.x} ${startPosition.y} L ${endPosition.x} ${
		endPosition.y
	}`
	const position: Position = {
		x: startPosition.x + (endPosition.x - startPosition.x) / 2,
		y: startPosition.y + (endPosition.y - startPosition.y) / 2
	}

	return (
		<g id={data.id + 'g'} onClick={handleClick}>
			<path
				id={data.id}
				className="Transition"
				d={path}
				fill="black"
				stroke={selected ? 'blue' : '#aaa'}
				strokeWidth={2}
				markerEnd="url(#arrowHead)"
			/>
			<text
				id={data.id + 'text'}
				fill="black"
				fontFamily="Roboto"
				x={position.x + 8}
				y={position.y}
				fontSize={20}
			>
				{data.name}
			</text>
		</g>
	)
}

export default Transition
