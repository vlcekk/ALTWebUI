import * as React from 'react'

import { Position } from './Canvas'
import useCanvas from '../hooks/useCanvas'

// type Status = 'placed' | 'selected' | 'created'
type Variant = 'default' | 'disabled'

interface Props {
	id: string
	startPosition: Position
	endPosition: Position
	name?: string
	variant?: Variant
}

function Transition(props: Props) {
	const { id, startPosition, endPosition, name, variant } = props
	const [state, dispatch] = useCanvas()

	function handleClick() {
		if (variant === 'disabled') return
		if (state.buildTransition) {
			dispatch({ type: 'setBuildTransitionState', id })
		} else {
			dispatch({ type: 'selectState', id })
		}
	}

	const path = `M ${startPosition.x} ${startPosition.y} L ${endPosition.x} ${
		endPosition.y
	}`
	const position: Position = {
		x: startPosition.x + (endPosition.x - startPosition.x) / 2,
		y: startPosition.y + (endPosition.y - startPosition.y) / 2
	}

	return (
		<g id={id + 'g'}>
			<path
				id={id}
				className="Transition"
				d={path}
				fill="black"
				stroke="#aaa"
				strokeWidth={2}
				onClick={handleClick}
			/>
			<text
				id={id + 'text'}
				fill="black"
				fontFamily="Roboto"
				x={position.x + 8}
				y={position.y}
				fontSize={20}
			>
				{name}
			</text>
		</g>
	)
}

export default Transition
