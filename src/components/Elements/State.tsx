import * as React from 'react'

import { Theme } from '@material-ui/core/styles'
import TransitionIcon from '@material-ui/icons/ArrowRightAlt'
import { makeStyles } from '@material-ui/styles'

import IState from '../../interfaces/State'
import FinalState from './FinalState'
import InitialState from './InitialState'

interface Props {
	data: IState
	isInitial?: boolean
	isFinal?: boolean
	isSelected?: boolean
	isGhost?: boolean
	hasError?: boolean
	hasTransitionSelected?: boolean
	onClick?: (e: React.MouseEvent<SVGCircleElement, MouseEvent>) => void
	onMouseUp?: (e: React.MouseEvent<SVGCircleElement, MouseEvent>) => void
	onMouseDown?: (e: React.MouseEvent<SVGCircleElement, MouseEvent>) => void
	onMouseMove?: (e: React.MouseEvent<SVGCircleElement, MouseEvent>) => void
}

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
				pointerEvents: 'none'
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
		pointerEvents: 'none'
	},
	overlay: {
		display: 'none',
		'& > #shadow': {
			display: 'none',
			pointerEvents: 'none'
		},
		'&:hover > #shadow': {
			display: 'block',
			fill: theme.palette.text.disabled
		}
	},
	transition: {
		strokeWidth: 1,
		stroke: theme.palette.grey[400],
		fill: 'white',
		'&:hover': {
			stroke: theme.palette.primary.light
		}
	},
	transitionIcon: {
		pointerEvents: 'none'
	}
}))

function State(props: Props, textRef: React.Ref<SVGTextElement>) {
	const {
		data,
		hasError,
		hasTransitionSelected,
		isInitial,
		isFinal,
		isGhost,
		isSelected,
		onClick,
		onMouseDown,
		onMouseMove,
		onMouseUp
	} = props
	const classes = useStyles()

	const id = 'state_' + data.id
	let size = data.size > 18 ? data.size : 18
	size += 4

	function handleIconMouseDown() {}
	console.log(textRef)
	console.log(data.name)

	return (
		<g id={id} className={classes.root} data-ghost={isGhost}>
			<InitialState
				id={data.id}
				show={isInitial || false}
				position={data.position}
				size={size}
			/>
			<FinalState
				show={isFinal || false}
				position={data.position}
				size={size}
			/>
			<circle
				className={classes.state}
				r={size}
				cx={data.position.x}
				cy={data.position.y}
				onClick={onClick}
				onMouseUp={onMouseUp}
				onMouseDown={onMouseDown}
				onMouseMove={onMouseMove}
				data-error={hasError}
				data-selected={isSelected}
				data-transition-selected={hasTransitionSelected}
			/>
			<text
				className={classes.text}
				x={data.position.x}
				y={data.position.y}
				ref={textRef}
				alignmentBaseline="middle"
				textAnchor="middle"
			>
				{data.name}
			</text>

			<g
				id="overlay"
				className={classes.overlay}
				transform={`translate(${data.position.x}, ${data.position.y -
					size})`}
			>
				<circle id="shadow" r={size + 0.5} cy={size} />
				<circle
					className={classes.transition}
					r={12}
					onMouseDown={handleIconMouseDown}
				/>
				<TransitionIcon
					width={24}
					height={24}
					x={-12}
					y={-12}
					color="action"
					className={classes.transitionIcon}
					alignmentBaseline="middle"
					textAnchor="middle"
				/>
			</g>
		</g>
	)
}

export default React.memo(React.forwardRef(State), (prevProps, nextProps) => {
	if (prevProps.data.name !== nextProps.data.name) {
		return false
	}
	if (prevProps.data.position.x !== nextProps.data.position.x) return false
	if (prevProps.data.position.y !== nextProps.data.position.y) return false
	if (prevProps.data.size !== nextProps.data.size) return false
	if (prevProps.isInitial !== nextProps.isInitial) return false
	if (prevProps.isFinal !== nextProps.isFinal) return false
	if (prevProps.isSelected !== nextProps.isSelected) return false
	if (prevProps.isGhost !== nextProps.isGhost) return false
	if (prevProps.hasError !== nextProps.hasError) return false
	if (prevProps.hasTransitionSelected !== nextProps.hasTransitionSelected)
		return false
	return true
})
