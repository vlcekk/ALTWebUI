import * as React from 'react'
import { useEffect, createRef } from 'react'
import classnames from 'classnames'

import { makeStyles } from '@material-ui/styles'

import useCanvas from '../hooks/useCanvas'
import useCursor from '../hooks/useCursor'
import useDrag from '../hooks/useDrag'
import IState from '../interfaces/State'
import { Actions } from '../state/canvas'

// type Status = 'placed' | 'selected' | 'created'
type Variant = 'default' | 'disabled'

interface Props {
	data: IState
	variant?: Variant
}

const useStyles = makeStyles({
	root: {
		cursor: 'pointer',
		'&:hover rect': {
			stroke: '#4285F4',
			opacity: 0.8
		}
	},
	disabled: {
		pointerEvents: 'none'
	},
	state: {
		strokeWidth: 1,
		stroke: 'rgba(0, 0, 0, 0.12)',
		fill: 'white',
		rx: 2,
		ry: 2
	},
	selected: {
		stroke: '#4285F4'
	},
	selectedTransition: {
		stroke: '#29bc33'
	},
	text: {
		fill: 'rgba(0,0,0,0.87)',
		fontFamily: 'Roboto',
		fontSize: 20
	},
	initialCircle: {
		fill: '#E0E0E0'
	},
	initialArrow: {
		strokeWidth: 2,
		stroke: '#E0E0E0'
	}
})

function State(props: Props) {
	const { data, variant } = props
	const classes = useStyles({})
	const [state, dispatch] = useCanvas()
	const [isDragging, setDragging] = useDrag()
	const cursorPosition = useCursor(isDragging, data.position)
	const selected = state.selectedState === data.id
	const selectedAsTransition =
		state.buildTransitionStates.includes(data.id) ||
		(state.selectedTransition &&
			(state.transitions[state.selectedTransition].startState ===
				data.id ||
				state.transitions[state.selectedTransition].endState ===
					data.id))

	const isInitial = state.initialState === data.id
	const textRef = createRef<SVGTextElement>()
	const rootClassName = classnames({
		[classes.root]: variant !== 'disabled',
		[classes.disabled]: variant === 'disabled'
	})
	const className = classnames(classes.state, {
		[classes.selected]: selected,
		[classes.selectedTransition]: selectedAsTransition
	})

	useEffect(
		() => {
			if (variant === 'disabled') return
			if (isDragging) {
				dispatch(
					Actions.setStatePosition(data.id, {
						x: cursorPosition.x - data.size.width / 2,
						y: cursorPosition.y - data.size.height / 2
					})
				)
			}
		},
		[isDragging, cursorPosition]
	)

	useEffect(
		() => {
			if (variant === 'disabled') return
			const rect = textRef.current!.getBoundingClientRect()
			dispatch(
				Actions.setStateSize(data.id, {
					width: rect.width + 20,
					height: rect.height + 20
				})
			)
		},
		[data.name]
	)

	function handleClick() {
		if (variant === 'disabled') return
		if (state.buildTransition) {
			dispatch(Actions.setBuildTransitionState(data.id))
		} else {
			dispatch(Actions.selectState(data.id))
		}
	}

	function handleMouseDown(e: React.MouseEvent<SVGRectElement>) {
		if (
			variant === 'disabled' ||
			state.buildTransition ||
			state.selectedTransition
		)
			return
		setDragging(true)
	}

	return (
		<g
			className={rootClassName}
			onClick={handleClick}
			onMouseDown={handleMouseDown}
		>
			<rect
				className={className}
				width={data.size.width}
				height={data.size.height}
				x={data.position.x}
				y={data.position.y}
			/>
			<text
				className={classes.text}
				x={data.position.x + 8}
				y={data.position.y + 24}
				ref={textRef}
			>
				{data.name}
			</text>
			{isInitial && (
				<React.Fragment>
					<circle
						className={classes.initialCircle}
						r={12}
						cx={data.position.x + data.size.width / 2}
						cy={data.position.y - 60}
					/>
					<path
						className={classes.initialArrow}
						d={`M ${data.position.x + data.size.width / 2} ${data
							.position.y - 50} L ${data.position.x +
							data.size.width / 2} ${data.position.y - 2}`}
						markerEnd="url(#arrowHead)"
					/>
				</React.Fragment>
			)}
		</g>
	)
}

export default State
