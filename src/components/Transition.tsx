import * as React from 'react'
import * as classnames from 'classnames'

import { makeStyles } from '@material-ui/styles'

import useCanvas from '../hooks/useCanvas'
import { Position } from '../interfaces/Position'
import ITransition from '../interfaces/Transition'
import { Actions } from '../state/canvas'

// type Status = 'placed' | 'selected' | 'created'
type Variant = 'default' | 'disabled'

interface Props {
	data: ITransition
	variant?: Variant
}

const useStyles = makeStyles({
	root: {
		cursor: 'pointer',
		'&:hover path': {
			stroke: '#4285F4',
			opacity: 0.8
		}
	},
	transition: {
		strokeWidth: 2,
		stroke: '#E0E0E0',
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
	const className = classnames(classes.transition, {
		[classes.selected]: selected
	})

	function handleClick() {
		if (variant === 'disabled') return
		if (state.buildTransition) {
			dispatch(Actions.setBuildTransitionState(data.id))
		} else {
			dispatch(Actions.selectState(data.id))
		}
	}

	// Soon trigonometry :(
	const startState = state.states[data.startState]
	const endState = state.states[data.endState]
	const startPoint = {
		x: startState.position.x + startState.size.width / 2,
		y: startState.position.y + startState.size.height / 2
	}
	const endPoint = {
		x: endState.position.x + endState.size.width / 2,
		y: endState.position.y + endState.size.height / 2
	}

	const path = `M ${startPoint.x} ${startPoint.y} L ${endPoint.x} ${
		endPoint.y
	}`
	const position: Position = {
		x: startPoint.x + (endPoint.x - startPoint.x) / 2,
		y: startPoint.y + (endPoint.y - startPoint.y) / 2
	}

	return (
		<g className={classes.root} onClick={handleClick}>
			<path className={className} d={path} markerEnd="url(#arrowHead)" />
			<text className={classes.text} x={position.x + 12} y={position.y}>
				{data.name}
			</text>
		</g>
	)
}

export default Transition
