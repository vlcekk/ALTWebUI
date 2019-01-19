import * as React from 'react'
import classnames from 'classnames'

import { makeStyles } from '@material-ui/styles'

import CanvasContext from '../hooks/CanvasContext'
import DataContext from '../hooks/DataContext'
import Position from '../interfaces/Position'
import ITransition from '../interfaces/Transition'
import { Actions as CanvasActions } from '../state/canvas'
import { Actions as DataActions } from '../state/data'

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
	const classes = useStyles()
	const [canvasState, canvasDispatch] = React.useContext(CanvasContext)
	const [dataState] = React.useContext(DataContext)

	const { data, variant } = props
	const { selectedTransition } = canvasState
	const { states } = dataState
	const selected = selectedTransition === data.id
	const className = classnames(classes.transition, {
		[classes.selected]: selected
	})

	function handleClick() {
		if (variant === 'disabled') return
		canvasDispatch(CanvasActions.selectTransition(data.id))
	}

	const startState = states[data.startState]
	const endState = states[data.endState]

	const startPoint = {
		x: startState.position.x + startState.size.width / 2,
		y: startState.position.y + startState.size.height / 2
	}
	const endPoint = {
		x: endState.position.x + endState.size.width / 2,
		y: endState.position.y + endState.size.height / 2
	}

	const angle = Math.atan2(
		startPoint.y - endPoint.y,
		startPoint.x - endPoint.x
	)

	const distanceStart = Math.min(
		Math.abs(startState.size.width / 2 / Math.cos(angle)),
		Math.abs(startState.size.height / 2 / Math.sin(angle))
	)

	const distanceEnd = Math.min(
		Math.abs(endState.size.width / 2 / Math.cos(angle)),
		Math.abs(endState.size.height / 2 / Math.sin(angle))
	)

	startPoint.x -= Math.round(Math.cos(angle) * distanceStart)
	startPoint.y -= Math.round(Math.sin(angle) * distanceStart)

	endPoint.x += Math.round(Math.cos(angle) * distanceEnd)
	endPoint.y += Math.round(Math.sin(angle) * distanceEnd)

	const path = `M ${startPoint.x + 2} ${startPoint.y + 2} L ${endPoint.x -
		2} ${endPoint.y - 2}`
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
