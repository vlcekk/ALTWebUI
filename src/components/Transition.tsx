import * as React from 'react'

import { Theme } from '@material-ui/core/styles'
import { makeStyles } from '@material-ui/styles'

import CanvasContext from '../hooks/CanvasContext'
import CursorContext from '../hooks/CursorContext'
import DataContext from '../hooks/DataContext'
import ToolbarContext from '../hooks/ToolbarContext'
import Position from '../interfaces/Position'
import ITransition from '../interfaces/Transition'
import { Actions as CanvasActions } from '../state/canvas'
import { Actions as ToolbarActions } from '../state/toolbar'
import { hasTransitionError } from '../utils/errors'
import {
	getEdgePoints,
	getEdgePointsCursor,
	curvePoint,
	middlePoint
} from '../utils/positioning'
import { curve } from '../utils/svg'

type Variant = 'default' | 'ghost'

interface Props {
	data: ITransition
	variant?: Variant
}

const useStyles = makeStyles((theme: Theme) => ({
	root: {
		cursor: 'pointer',
		'&[data-ghost="true"]': {
			pointerEvents: 'none'
		},
		'&:hover > path': {
			stroke: theme.palette.primary.light
		},
		'&:hover > marker': {
			fill: theme.palette.primary.light
		}
	},
	line: {
		strokeWidth: 2,
		stroke: theme.palette.grey[300],
		fill: 'none',
		'&[data-error="true"]': {
			stroke: theme.palette.error.main
		},
		'&[data-selected="true"]': {
			stroke: theme.palette.primary.main
		}
	},
	arrowHead: {
		fill: theme.palette.grey[300],
		'&[data-error="true"]': {
			fill: theme.palette.error.main
		},
		'&[data-selected="true"]': {
			fill: theme.palette.primary.main
		}
	},
	text: {
		fill: theme.palette.text.primary,
		fontFamily: 'Roboto',
		fontSize: 20
	}
}))

function Transition(props: Props) {
	const classes = useStyles()
	const [canvasState, canvasDispatch] = React.useContext(CanvasContext)
	const cursor = React.useContext(CursorContext)
	const [dataState] = React.useContext(DataContext)
	const [, toolbarDispatch] = React.useContext(ToolbarContext)

	const { data, variant } = props
	const { selectedTransition } = canvasState
	const { states, transitions } = dataState
	const selected = selectedTransition === data.id
	const hasError = hasTransitionError(transitions, data)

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

	const sameTransitions = [
		...Object.values(dataState.transitions).filter(
			t =>
				t.startState === data.startState && t.endState === data.endState
		),
		...Object.values(dataState.transitions).filter(
			t =>
				t.startState === data.endState && t.endState === data.startState
		)
	]
	const index =
		sameTransitions.length === 0
			? 0
			: sameTransitions.map(t => t.id).indexOf(data.id) -
			  Math.floor(sameTransitions.length / 2)

	let path: string
	let textPosition: Position
	if (data.startState === data.endState) {
		const middle = middlePoint(startPoint, endPoint)
		const left: Position = {
			x: middle.x - (2 * startState.size.width) / 2,
			y: middle.y - (4 * startState.size.height) / 2
		}
		const right: Position = {
			x: middle.x + (2 * startState.size.width) / 2,
			y: middle.y - (4 * startState.size.height) / 2
		}
		path = curve(startPoint, endPoint, left, right)
		textPosition = {
			x: middle.x - (1 * startState.size.width) / 2,
			y: middle.y - (7 * startState.size.height) / 4
		}
	} else {
		const curveMiddle = curvePoint(startPoint, endPoint, index)
		path = curve(startPoint, endPoint, curveMiddle, curveMiddle)
		textPosition = curveMiddle
	}

	return (
		<g
			className={classes.root}
			onClick={handleClick}
			data-ghost={variant === 'ghost'}
		>
			<marker
				id={'arrowHead_' + data.id}
				orient="auto"
				markerWidth="3"
				markerHeight="6"
				refX="3"
				refY="3"
				data-error={hasError}
				data-selected={selected}
				className={classes.arrowHead}
			>
				<path d="M0,0 V6 L3,3 Z" />
			</marker>
			<path
				className={classes.line}
				d={path}
				data-error={hasError}
				data-selected={selected}
				markerEnd={'url(#arrowHead_' + data.id + ')'}
			/>
			<text
				className={classes.text}
				x={textPosition.x + 12}
				y={textPosition.y}
			>
				{data.name}
			</text>
		</g>
	)
}

export default Transition
