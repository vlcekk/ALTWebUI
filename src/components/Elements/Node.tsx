import * as React from 'react'

import { Theme } from '@material-ui/core/styles'
import { makeStyles } from '@material-ui/styles'

import AlgorithmNode from '../../interfaces/AlgorithmNode'

interface Props {
	/** State element data */
	data: AlgorithmNode
	isSelected?: boolean
	isGhost?: boolean
	/** Show tool overlay */
	showOverlay?: boolean
	hasError?: boolean
	/** Some transition from or to this state is selected */
	hasTransitionSelected?: boolean
	/** New transition from this state is being built */
	buildTransition?: boolean
	onClick?: (e: React.MouseEvent<SVGCircleElement, MouseEvent>) => void
	onMouseUp?: (e: React.MouseEvent<SVGCircleElement, MouseEvent>) => void
	onMouseDown?: (e: React.MouseEvent<SVGCircleElement, MouseEvent>) => void
	onMouseMove?: (e: React.MouseEvent<SVGCircleElement, MouseEvent>) => void
}

const noneString: 'none' = 'none'
const useStyles = makeStyles((theme: Theme) => ({
	root: {
		cursor: 'pointer',
		'&[data-ghost="true"]': {
			opacity: 0.4
		},
		'&:hover > #overlay': {
			display: 'block'
		},
		'& > #final': {
			'& > circle': {
				strokeWidth: 2,
				stroke: theme.palette.grey[400],
				fillOpacity: 0,
				rx: 4,
				ry: 4,
				pointerEvents: noneString
			}
		},
		'& > #initial': {
			'& > circle': {
				fill: theme.palette.grey[400]
			},
			'& > path': {
				strokeWidth: 2,
				stroke: theme.palette.grey[400]
			},
			'& > marker': {
				fill: theme.palette.grey[400]
			}
		}
	},
	state: {
		strokeWidth: 2,
		stroke: theme.palette.grey[400],
		fill: theme.palette.common.white,
		rx: 2,
		ry: 2,
		'&:hover': {
			stroke: theme.palette.primary.light
		},
		'&[data-error="true"]': {
			stroke: theme.palette.error.main
		},
		'&[data-selected="true"]': {
			stroke: theme.palette.primary.main
		},
		'&[data-transition-selected="true"]': {
			stroke: theme.palette.secondary.main
		}
	},
	text: {
		fill: theme.palette.text.primary,
		fontFamily: 'Roboto',
		fontSize: 20,
		pointerEvents: noneString
	}
}))

const circleRadius = 5

/**
 * Represents the state element in state machine
 *
 * @param {Props} props
 * @param {React.Ref<SVGTextElement>} textRef Reference to the name of state used to calculate the state size
 * @returns
 */
function Node(props: Props, textRef: React.Ref<SVGTextElement>) {
	const {
		data,
		hasError,
		hasTransitionSelected,
		isGhost,
		isSelected,
		showOverlay,
		onClick,
		onMouseDown,
		onMouseMove,
		onMouseUp
	} = props
	const classes = useStyles()

	const id = 'node_' + data.id

	const height = data.height * 2
	const width = data.width * 2
	const x = data.position.x - data.height
	const y = data.position.y - data.width

	return (
		<g id={id} className={classes.root} data-ghost={isGhost}>
			<rect
				className={classes.state}
				height={height}
				width={width}
				x={x}
				y={y}
				onClick={onClick as any}
				onMouseUp={onMouseUp as any}
				onMouseDown={onMouseDown as any}
				onMouseMove={onMouseMove as any}
				data-error={hasError}
				data-selected={isSelected}
				data-transition-selected={hasTransitionSelected}
			/>
			{data.params.map(({ name, type }, index, { length }) => (
				<circle
					key={index}
					cx={x}
					cy={y + ((index + 1) * height) / (length + 1)}
					r={circleRadius}
					stroke={'#f00'}
					fill={'none'}
					pointerEvents={'all'}
				></circle>
			))}
			<circle
				cx={x + width}
				cy={y + width / 2}
				r={circleRadius}
				stroke={'#f00'}
				fill={'none'}
			></circle>
			<text
				className={classes.text}
				x={data.position.x}
				y={data.position.y}
				ref={textRef}
				alignmentBaseline="middle"
				textAnchor="middle"
				transform={`translate(${data.position.x},${data.position.y})`}
			>
				<tspan x={0} y={6}>
					{data.name}
				</tspan>
			</text>
		</g>
	)
}

export default React.memo(React.forwardRef(Node), (prevProps, nextProps) => {
	if (prevProps.data.name !== nextProps.data.name) {
		return false
	}
	if (prevProps.data.position.x !== nextProps.data.position.x) return false
	if (prevProps.data.position.y !== nextProps.data.position.y) return false
	if (prevProps.data.width !== nextProps.data.width) return false
	if (prevProps.isSelected !== nextProps.isSelected) return false
	if (prevProps.isGhost !== nextProps.isGhost) return false
	if (prevProps.hasError !== nextProps.hasError) return false
	if (prevProps.showOverlay !== nextProps.showOverlay) return false
	if (prevProps.onClick !== nextProps.onClick) return false
	if (prevProps.onMouseDown !== nextProps.onMouseDown) return false
	if (prevProps.onMouseMove !== nextProps.onMouseMove) return false
	if (prevProps.onMouseUp !== nextProps.onMouseUp) return false
	if (prevProps.hasTransitionSelected !== nextProps.hasTransitionSelected)
		return false
	if (prevProps.buildTransition !== nextProps.hasTransitionSelected)
		return false
	return true
})
