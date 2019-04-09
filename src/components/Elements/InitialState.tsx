import React from 'react'

import Position from '../../interfaces/Position'
import { line } from '../../utils/svg'

interface Props {
	id: string
	show: boolean
	position: Position
	size: number
}

function InitialState(props: Props) {
	const { id, show, position, size } = props

	if (!show) return null

	const markerId = 'initial_' + id
	const path = line(
		{
			x: position.x - size - 50,
			y: position.y
		},
		{
			x: position.x - size,
			y: position.y
		}
	)

	return (
		<g id="initial">
			<marker
				id={markerId}
				orient="auto"
				markerWidth="3"
				markerHeight="6"
				refX="3"
				refY="3"
			>
				<path d="M0,0 V6 L3,3 Z" />
			</marker>
			<circle r={8} cx={position.x - size - 50} cy={position.y} />
			<path d={path} markerEnd={`url(#${markerId})`} />
		</g>
	)
}

export default InitialState
