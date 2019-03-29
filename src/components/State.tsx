import * as React from 'react'

import { Theme } from '@material-ui/core/styles'
import TransitionIcon from '@material-ui/icons/ArrowRightAlt'
import { makeStyles } from '@material-ui/styles'

import CanvasContext from '../hooks/CanvasContext'
import CursorContext from '../hooks/CursorContext'
import DataContext from '../hooks/DataContext'
import ToolbarContext from '../hooks/ToolbarContext'
import useDrag from '../hooks/useDrag'
import Position from '../interfaces/Position'
import IState, { StateType } from '../interfaces/State'
import { Actions as CanvasActions } from '../state/canvas'
import { Actions as DataActions } from '../state/data'
import { Actions as ToolbarActions } from '../state/toolbar'
import { hasStateError } from '../utils/errors'
import { line } from '../utils/svg'

declare global {
	namespace JSX {
		interface IntrinsicElements {
			feDropShadow: any
		}
	}
}

const useStyles = makeStyles((theme: Theme) => ({
	root: {
		cursor: 'pointer',
		'&:hover > #button': {
			display: 'block'
		},
		'&[data-ghost="true"]': {
			opacity: 0.4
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
	initialCircle: {
		fill: theme.palette.grey[400]
	},
	initialArrow: {
		strokeWidth: 2,
		stroke: theme.palette.grey[400]
	},
	initialArrowHead: {
		fill: theme.palette.grey[400]
	},
	button: {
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
	},
	final: {
		strokeWidth: 1,
		stroke: theme.palette.grey[400],
		fillOpacity: 0,
		rx: 4,
		ry: 4,
		pointerEvents: 'none'
	}
}))

const {
	updateGhostState,
	selectState,
	useStateNameId,
	useTransitionNameId,
	updateGhostTransition
} = CanvasActions
const { addState, updateState, addTransition } = DataActions
const { setBuildState, setBuildTransition, setInput } = ToolbarActions

type Variant = 'default' | 'ghost'

interface Props {
	data: IState
	variant?: Variant
	type?: StateType
}

function State(props: Props) {
	const { data, variant, type } = props

	const [canvasState, canvasDispatch] = React.useContext(CanvasContext)
	const { position: cursor, offset, scale } = React.useContext(CursorContext)
	const [dataState, dataDispatch] = React.useContext(DataContext)
	const [toolbarState, toolbarDispatch] = React.useContext(ToolbarContext)
	const [isDragging, setDragging] = useDrag()
	const [isMoving, setMoving] = React.useState(false)
	const classes = useStyles()

	const {
		selectedState,
		selectedTransition,
		ghostTransition,
		transitionNameId
	} = canvasState
	const { states, transitions, initialStates, finalStates } = dataState
	const { buildTransition } = toolbarState

	const selected = selectedState === data.id
	const selectedAsTransition =
		selectedTransition &&
		(transitions[selectedTransition].startState === data.id ||
			transitions[selectedTransition].endState === data.id)
	const isInitial = initialStates.includes(data.id) || type === 'initial'
	const isFinal = finalStates.includes(data.id) || type === 'final'
	const hasError = hasStateError(states, data)
	const textRef = React.createRef<SVGTextElement>()

	React.useLayoutEffect(() => {
		const position: Position = {
			x: (1 / scale) * (cursor.x - offset.x),
			y: (1 / scale) * (cursor.y - offset.y)
		}
		if (variant === 'ghost') {
			canvasDispatch(updateGhostState({ position }))
		}
		if (isDragging && isMoving) {
			dataDispatch(updateState(data.id, { ...data, position }))
		}
	}, [isDragging, cursor, isMoving])

	React.useLayoutEffect(() => {
		const rect = textRef.current!.getBoundingClientRect()
		let size = rect.width > rect.height ? rect.width : rect.height
		size = size / 2
		if (variant === 'ghost') {
			canvasDispatch(updateGhostState({ size }))
		} else {
			dataDispatch(updateState(data.id, { ...data, size }))
		}
	}, [data.name, textRef.current])

	function handleClick() {
		if (variant === 'ghost' || buildTransition) return
		canvasDispatch(selectState(data.id))
		toolbarDispatch(setInput(data.name))
	}

	function handleMouseDown(e: React.MouseEvent<SVGCircleElement>) {
		e.preventDefault()
		if (selectedTransition || buildTransition) return
		setDragging(true)
	}

	function handleMouseMove(e: React.MouseEvent<SVGCircleElement>) {
		e.preventDefault()
		if (isDragging) {
			setMoving(true)
		}
	}

	function handleMouseUp(e: React.MouseEvent<SVGCircleElement>) {
		if (selectedTransition) return
		if (variant === 'ghost') {
			dataDispatch(
				addState(
					{
						name: data.name,
						position: data.position,
						size: data.size
					},
					type
				)
			)
			canvasDispatch(useStateNameId())
			toolbarDispatch(setBuildState(false))
		} else if (buildTransition) {
			if (ghostTransition.startState) {
				dataDispatch(
					addTransition({
						...ghostTransition,
						name: ghostTransition.name + transitionNameId,
						endState: data.id
					})
				)
				canvasDispatch(useTransitionNameId())
				canvasDispatch(updateGhostTransition({ startState: '' }))
				toolbarDispatch(setBuildTransition(false))
			} else {
				canvasDispatch(updateGhostTransition({ startState: data.id }))
			}
		} else {
			setDragging(false)
			setMoving(false)
		}
	}

	function handleIconMouseDown(e: React.MouseEvent<SVGCircleElement>) {
		e.preventDefault()
		canvasDispatch(updateGhostTransition({ startState: data.id }))
		toolbarDispatch(setBuildTransition(true))
	}

	let size = data.size > 18 ? data.size : 18
	size += 4
	const initialArrowPath = line(
		{
			x: data.position.x,
			y: data.position.y - size - 50
		},
		{
			x: data.position.x,
			y: data.position.y - size
		}
	)

	return (
		<g className={classes.root} data-ghost={variant === 'ghost'}>
			{isInitial && (
				<React.Fragment>
					<marker
						id={'arrowHead_' + data.id}
						orient="auto"
						markerWidth="3"
						markerHeight="6"
						refX="3"
						refY="3"
						className={classes.initialArrowHead}
					>
						<path d="M0,0 V6 L3,3 Z" />
					</marker>
					<circle
						className={classes.initialCircle}
						r={8}
						cx={data.position.x}
						cy={data.position.y - size - 50}
					/>
					<path
						className={classes.initialArrow}
						d={initialArrowPath}
						markerEnd={'url(#arrowHead_' + data.id + ')'}
					/>
				</React.Fragment>
			)}
			{isFinal && (
				<circle
					className={classes.final}
					r={size + 4}
					cx={data.position.x}
					cy={data.position.y}
				/>
			)}
			<circle
				className={classes.state}
				// filter={'url(#shadow)'}
				r={size}
				cx={data.position.x}
				cy={data.position.y}
				onClick={handleClick}
				onMouseUp={handleMouseUp}
				onMouseDown={handleMouseDown}
				onMouseMove={handleMouseMove}
				data-error={hasError}
				data-selected={selected}
				data-transition-selected={selectedAsTransition}
				id={'state#' + data.id}
			/>
			<text
				className={classes.text}
				x={data.position.x}
				y={data.position.y}
				ref={textRef}
				alignmentBaseline="middle"
				textAnchor="middle"
			>
				{data.name.split('\n').map((line, i) => (
					<tspan
						key={i}
						x={data.position.x}
						dy={i === 0 ? 0 : '1em'}
						alignmentBaseline="middle"
						textAnchor="middle"
					>
						{line}
					</tspan>
				))}
			</text>

			{variant !== 'ghost' && (
				<g
					id="button"
					className={classes.button}
					transform={`translate(${data.position.x}, ${data.position
						.y - size})`}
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
			)}
		</g>
	)
}

export default State
