import * as React from 'react'

import { Theme } from '@material-ui/core/styles'
import { makeStyles } from '@material-ui/styles'

import Position from '../../interfaces/Position'
import ITransition from '../../interfaces/Transition'
import { curvePoint, middlePoint } from '../../utils/positioning'
import { curve } from '../../utils/svg'

interface Props {
	data: ITransition
	fromPoint: Position
	toPoint: Position
	isSelected?: boolean
	isGhost?: boolean
	isIdentity?: boolean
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
		strokeWidth: 4,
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
		fromPoint,
		toPoint,
		hasError,
		hasReverseTransition,
		isGhost,
		isSelected,
		isIdentity,
		onClick
	} = props
	const classes = useStyles()

	const id = 'transition_' + data.id

	let path: string
	if (isIdentity) {
		const middle = middlePoint(fromPoint, toPoint)
		const size = Math.abs(fromPoint.x - toPoint.x)
		const left: Position = {
			x: middle.x - (2 * size) / 2,
			y: middle.y - (4 * size) / 2
		}
		const right: Position = {
			x: middle.x + (2 * size) / 2,
			y: middle.y - (4 * size) / 2
		}
		path = curve(fromPoint, toPoint, left, right)
	} else {
		const curveMiddle = curvePoint(
			fromPoint,
			toPoint,
			hasReverseTransition ? 1 : 0
		)
		path = curve(fromPoint, toPoint, curveMiddle, curveMiddle)
	}

	const lines = data.name.split('\n')
	const textYPosition = (i: number) => i * 20 - ((lines.length - 1) * 20) / 2
	const text = lines.map((line, i) => (
		<React.Fragment key={i}>
			<text className={classes.textBckg} dy={textYPosition(i)}>
				<textPath
					xlinkHref={'#path_' + data.id}
					startOffset="50%"
					textAnchor="middle"
					alignmentBaseline="middle"
				>
					{line}
				</textPath>
			</text>
			<text className={classes.text} dy={textYPosition(i)}>
				<textPath
					xlinkHref={'#path_' + data.id}
					startOffset={'50%'}
					textAnchor="middle"
					alignmentBaseline="middle"
				>
					{line}
				</textPath>
			</text>
		</React.Fragment>
	))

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
			{text}
		</g>
	)
}

export default React.memo(Transition, (prevProps, nextProps) => {
	if (prevProps.data.name !== nextProps.data.name) return false
	if (prevProps.fromPoint.x !== nextProps.fromPoint.x) return false
	if (prevProps.fromPoint.y !== nextProps.fromPoint.y) return false
	if (prevProps.toPoint.x !== nextProps.toPoint.x) return false
	if (prevProps.toPoint.y !== nextProps.toPoint.y) return false
	if (prevProps.isSelected !== nextProps.isSelected) return false
	if (prevProps.hasError !== nextProps.hasError) return false
	if (prevProps.onClick !== nextProps.onClick) return false
	if (prevProps.hasReverseTransition !== nextProps.hasReverseTransition)
		return false
	return true
})
