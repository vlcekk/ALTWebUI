import * as React from 'react'
import classnames from 'classnames'

import { makeStyles } from '@material-ui/styles'

import CanvasContext from '../hooks/CanvasContext'
import CursorContext from '../hooks/CursorContext'
import DataContext from '../hooks/DataContext'
import useDrag from '../hooks/useDrag'
import IState from '../interfaces/State'
import { Actions as CanvasActions } from '../state/canvas'
import { Actions as DataActions } from '../state/data'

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
	const [canvasState, canvasDispatch] = React.useContext(CanvasContext)
	const cursor = React.useContext(CursorContext)
	const [dataState, dataDispatch] = React.useContext(DataContext)
	const [isDragging, setDragging] = useDrag()
	const classes = useStyles()

	const { data, variant } = props
	const {
		selectedState,
		selectedTransition,
		buildTransitionStates
	} = canvasState
	const { transitions, initialStates } = dataState
	const selected = selectedState === data.id
	const selectedAsTransition =
		buildTransitionStates.includes(data.id) ||
		(selectedTransition &&
			(transitions[selectedTransition].startState === data.id ||
				transitions[selectedTransition].endState === data.id))
	const isInitial = initialStates.includes(data.id)
	const textRef = React.createRef<SVGTextElement>()
	const rootClassName = classnames({
		[classes.root]: variant !== 'disabled',
		[classes.disabled]: variant === 'disabled'
	})
	const className = classnames(classes.state, {
		[classes.selected]: selected,
		[classes.selectedTransition]: selectedAsTransition
	})

	React.useEffect(
		() => {
			if (variant === 'disabled') return
			if (isDragging) {
				dataDispatch(
					DataActions.updateState(data.id, {
						...data,
						position: {
							x: cursor.x - data.size.width / 2,
							y: cursor.y - data.size.height / 2
						}
					})
				)
			}
		},
		[isDragging, cursor]
	)

	React.useEffect(
		() => {
			if (variant === 'disabled') return
			const rect = textRef.current!.getBoundingClientRect()
			dataDispatch(
				DataActions.updateState(data.id, {
					...data,
					size: {
						width: rect.width + 20,
						height: rect.height + 20
					}
				})
			)
		},
		[data.name]
	)

	function handleClick() {
		if (variant === 'disabled') return
		canvasDispatch(CanvasActions.selectState(data.id))
	}

	function handleMouseDown(e: React.MouseEvent<SVGRectElement>) {
		if (variant === 'disabled' || selectedTransition) return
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
