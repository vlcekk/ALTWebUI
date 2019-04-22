import React from 'react'

import Position, {
	round,
	substract,
	toPosition
} from '../../interfaces/Position'
import { line } from '../../utils/svg'

const BEGIN = -50
const END = -4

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

	const begin = toPosition(size - BEGIN, 0)
	const end = toPosition(size - END, 0)

	const path = line(substract(position, begin), substract(position, end))
	const edgePosition = round(substract(position, begin))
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
			<circle r={8} cx={edgePosition.x} cy={edgePosition.y} />
			<path d={path} markerEnd={`url(#${markerId})`} />
		</g>
	)
}

export default InitialState
