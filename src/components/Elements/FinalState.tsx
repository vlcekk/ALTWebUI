import React from 'react'

import Position from '../../interfaces/Position'

interface Props {
	show: boolean
	position: Position
	size: number
}

function FinalState(props: Props) {
	const { show, position, size } = props

	if (!show) return null

	return (
		<g id="final">
			<circle r={size + 4} cx={position.x} cy={position.y} />
		</g>
	)
}

export default FinalState
