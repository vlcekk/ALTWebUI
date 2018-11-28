import * as React from 'react'
import * as classnames from 'classnames'

import { makeStyles } from '@material-ui/styles'

import useCanvas from '../hooks/useCanvas'
import { Position } from '../interfaces/Position'
import ITransition from '../interfaces/Transition'

// type Status = 'placed' | 'selected' | 'created'
type Variant = 'default' | 'disabled'

interface Props {
	data: ITransition
	variant?: Variant
}

const useStyles = makeStyles({
	root: {
		strokeWidth: 4,
		stroke: 'rgba(0, 0, 0, 0.12)',
		'&:hover': {
			stroke: '#4285F4',
			opacity: 0.8
		}
	},
	selected: {
		stroke: '#4285F4'
	},
	selectedTransition: {
		stroke: '#29bc33s'
	},
	text: {
		fill: 'rgba(0,0,0,0.87)',
		fontFamily: 'Roboto',
		fontSize: 20
	}
})

function Transition(props: Props) {
	const { data, variant } = props
	const classes = useStyles({})
	const [state, dispatch] = useCanvas()
	const selected = state.selectedTransition === data.id
	const className = classnames(classes.root, {
		[classes.selected]: selected
	})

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
		<g onClick={handleClick}>
			<path className={className} d={path} markerEnd="url(#arrowHead)" />
			<text className={classes.text} x={position.x + 8} y={position.y}>
				{data.name}
			</text>
		</g>
	)
}

export default Transition
