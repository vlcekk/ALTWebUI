import * as React from 'react'
import classnames from 'classnames'

import { makeStyles } from '@material-ui/styles'

import CanvasContext from '../hooks/CanvasContext'
import CursorContext from '../hooks/CursorContext'
import DataContext from '../hooks/DataContext'
import ToolbarContext from '../hooks/ToolbarContext'
import Position from '../interfaces/Position'
import ITransition from '../interfaces/Transition'
import { Actions as CanvasActions } from '../state/canvas'
import { Actions as ToolbarActions } from '../state/toolbar'
import { getEdgePoints, getEdgePointsCursor } from '../utils/positioning'

// type Status = 'placed' | 'selected' | 'created'
type Variant = 'default' | 'ghost'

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
	const cursor = React.useContext(CursorContext)
	const [dataState] = React.useContext(DataContext)
	const [, toolbarDispatch] = React.useContext(ToolbarContext)

	const { data, variant } = props
	const { selectedTransition } = canvasState
	const { states } = dataState
	const selected = selectedTransition === data.id
	const className = classnames(classes.transition, {
		[classes.selected]: selected
	})

	if (data.startState === '') {
		return null
	}

	function handleClick() {
		if (variant === 'ghost') return
		canvasDispatch(CanvasActions.selectTransition(data.id))
		toolbarDispatch(ToolbarActions.setInput(data.name))
	}

	const startState = states[data.startState]
	const endState = states[data.endState]

	let points: {
		startPoint: Position
		endPoint: Position
	}
	if (endState) {
		points = getEdgePoints(startState, endState)
	} else {
		points = getEdgePointsCursor(startState, cursor)
	}
	const { startPoint, endPoint } = points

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
