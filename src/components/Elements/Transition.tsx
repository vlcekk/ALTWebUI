import * as React from 'react'

import { Theme } from '@material-ui/core/styles'
import { makeStyles } from '@material-ui/styles'

import Position from '../../interfaces/Position'
import IState from '../../interfaces/State'
import ITransition from '../../interfaces/Transition'
import { curvePoint, middlePoint, getEdgePoints } from '../../utils/positioning'
import { curve } from '../../utils/svg'

interface Props {
	data: ITransition
	startState: IState
	endState: IState
	isSelected?: boolean
	isGhost?: boolean
	hasReverseTransition?: boolean
	hasError?: boolean
	onClick?: (e: React.MouseEvent<SVGCircleElement, MouseEvent>) => void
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
	const {
		data,
		startState,
		endState,
		hasError,
		hasReverseTransition,
		isGhost,
		isSelected,
		onClick
	} = props
	const classes = useStyles()

	const id = 'transition_' + data.id
	const points = getEdgePoints(startState, endState)
	const { startPoint, endPoint } = points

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
			id={id}
			className={classes.root}
			onClick={onClick}
			data-ghost={isGhost}
		>
			<marker
				id={'arrowhead_' + data.id}
				orient="auto"
				markerWidth="3"
				markerHeight="6"
				refX="3"
				refY="3"
				data-error={hasError}
				data-selected={isSelected}
				className={classes.arrowHead}
			>
				<path d="M0,0 V6 L3,3 Z" />
			</marker>
			<path
				id={'path_' + data.id}
				className={classes.line}
				d={path}
				data-error={hasError}
				data-selected={isSelected}
				markerEnd={'url(#arrowhead_' + data.id + ')'}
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

export default React.memo(Transition, (prevProps, nextProps) => {
	if (prevProps.startState.position.x !== nextProps.startState.position.x)
		return false
	if (prevProps.startState.position.y !== nextProps.startState.position.y)
		return false
	if (prevProps.startState.size !== nextProps.startState.size) return false
	if (prevProps.endState.position.x !== nextProps.endState.position.x)
		return false
	if (prevProps.endState.position.y !== nextProps.endState.position.y)
		return false
	if (prevProps.endState.size !== nextProps.endState.size) return false
	if (prevProps.isSelected !== nextProps.isSelected) return false
	if (prevProps.isGhost !== nextProps.isGhost) return false
	if (prevProps.hasError !== nextProps.hasError) return false
	if (prevProps.hasReverseTransition !== nextProps.hasReverseTransition)
		return false
	return true
})
