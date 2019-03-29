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
	middlePoint,
	angle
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
		stroke: theme.palette.grey[400],
		fill: 'none',
		'&[data-error="true"]': {
			stroke: theme.palette.error.main
		},
		'&[data-selected="true"]': {
			stroke: theme.palette.primary.main
		}
	},
	arrowHead: {
		fill: theme.palette.grey[400],
		'&[data-error="true"]': {
			fill: theme.palette.error.main
		},
		'&[data-selected="true"]': {
			fill: theme.palette.primary.main
		}
	},
	textBckg: {
		stroke: theme.palette.grey[50],
		strokeWidth: 2,
		fontFamily: 'Roboto',
		fontSize: 16
	},
	text: {
		fill: theme.palette.text.primary,
		fontFamily: 'Roboto',
		fontSize: 16
	}
}))

function Transition(props: Props) {
	const classes = useStyles()
	const [canvasState, canvasDispatch] = React.useContext(CanvasContext)
	const { position: cursor } = React.useContext(CursorContext)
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

	if (!startState) return null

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

	const hasReverseTransition = Object.values(dataState.transitions).some(
		t => t.startState === data.endState && t.endState === data.startState
	)

	let path: string
	if (data.startState === data.endState) {
		const middle = middlePoint(startPoint, endPoint)
		const left: Position = {
			x: middle.x - (2 * startState.size) / 2,
			y: middle.y - (4 * startState.size) / 2
		}
		const right: Position = {
			x: middle.x + (2 * startState.size) / 2,
			y: middle.y - (4 * startState.size) / 2
		}
		path = curve(startPoint, endPoint, left, right)
	} else {
		const curveMiddle = curvePoint(
			startPoint,
			endPoint,
			hasReverseTransition ? 1 : 0
		)
		path = curve(startPoint, endPoint, curveMiddle, curveMiddle)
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
				id={'path_' + data.id}
				className={classes.line}
				d={path}
				data-error={hasError}
				data-selected={selected}
				markerEnd={'url(#arrowHead_' + data.id + ')'}
			/>

			<text className={classes.textBckg}>
				<textPath
					xlinkHref={'#path_' + data.id}
					startOffset="50%"
					textAnchor="middle"
					alignmentBaseline="middle"
				>
					{data.name}
				</textPath>
			</text>
			<text className={classes.text}>
				<textPath
					xlinkHref={'#path_' + data.id}
					startOffset="50%"
					textAnchor="middle"
					alignmentBaseline="middle"
				>
					{data.name}
				</textPath>
			</text>
		</g>
	)
}

export default Transition
