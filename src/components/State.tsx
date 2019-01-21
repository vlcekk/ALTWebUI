import * as React from 'react'
import classnames from 'classnames'

import TransitionIcon from '@material-ui/icons/ArrowRightAlt'
import { makeStyles } from '@material-ui/styles'

import CanvasContext from '../hooks/CanvasContext'
import CursorContext from '../hooks/CursorContext'
import DataContext from '../hooks/DataContext'
import ToolbarContext from '../hooks/ToolbarContext'
import useDrag from '../hooks/useDrag'
import Position from '../interfaces/Position'
import Size from '../interfaces/Size'
import IState from '../interfaces/State'
import { Actions as CanvasActions } from '../state/canvas'
import { Actions as DataActions } from '../state/data'
import { Actions as ToolbarActions } from '../state/toolbar'

const useStyles = makeStyles({
	root: {
		cursor: 'pointer'
	},
	ghost: {
		opacity: 0.5
	},
	state: {
		strokeWidth: 1,
		stroke: 'rgba(0, 0, 0, 0.12)',
		fill: 'white',
		rx: 2,
		ry: 2,
		'&:hover': {
			stroke: '#4285F4'
		}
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
		fontSize: 20,
		pointerEvents: 'none'
	},
	initialCircle: {
		fill: '#E0E0E0'
	},
	initialArrow: {
		strokeWidth: 2,
		stroke: '#E0E0E0'
	},
	transition: {
		strokeWidth: 1,
		stroke: 'rgba(0, 0, 0, 0.12)',
		fill: 'white',
		'&:hover': {
			stroke: '#4285F4'
		}
	},
	transitionIcon: {
		pointerEvents: 'none'
	},
	final: {
		strokeWidth: 1,
		stroke: 'rgba(0, 0, 0, 0.12)',
		fillOpacity: 0,
		rx: 4,
		ry: 4,
		pointerEvents: 'none'
	}
})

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
}

function State(props: Props) {
	const { data, variant } = props

	const [canvasState, canvasDispatch] = React.useContext(CanvasContext)
	const cursor = React.useContext(CursorContext)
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
	const { transitions, initialStates, finalStates } = dataState
	const { buildTransition } = toolbarState

	const selected = selectedState === data.id
	const selectedAsTransition =
		selectedTransition &&
		(transitions[selectedTransition].startState === data.id ||
			transitions[selectedTransition].endState === data.id)
	const isInitial = initialStates.includes(data.id)
	const isFinal = finalStates.includes(data.id)
	const textRef = React.createRef<SVGTextElement>()
	const rootClassName = classnames({
		[classes.root]: variant !== 'ghost',
		[classes.ghost]: variant === 'ghost'
	})
	const className = classnames(classes.state, {
		[classes.selected]: selected,
		[classes.selectedTransition]: selectedAsTransition
	})

	React.useEffect(
		() => {
			const position: Position = {
				x: cursor.x - data.size.width / 2,
				y: cursor.y - data.size.height / 2
			}
			if (variant === 'ghost') {
				canvasDispatch(updateGhostState({ position }))
			}
			if (isDragging && isMoving) {
				dataDispatch(updateState(data.id, { ...data, position }))
			}
		},
		[isDragging, cursor, isMoving]
	)

	React.useEffect(
		() => {
			const rect = textRef.current!.getBoundingClientRect()
			const size: Size = {
				width: rect.width + 20,
				height: rect.height + 20
			}
			if (variant === 'ghost') {
				canvasDispatch(updateGhostState({ size }))
			} else {
				dataDispatch(updateState(data.id, { ...data, size }))
			}
		},
		[data.name, textRef.current]
	)

	function handleClick() {
		if (variant === 'ghost' || buildTransition) return
		canvasDispatch(selectState(data.id))
		toolbarDispatch(setInput(data.name))
	}

	function handleMouseDown(e: React.MouseEvent<SVGRectElement>) {
		e.preventDefault()
		if (selectedTransition || buildTransition) return
		setDragging(true)
	}

	function handleMouseMove(e: React.MouseEvent<SVGRectElement>) {
		e.preventDefault()
		if (isDragging) {
			setMoving(true)
		}
	}

	function handleMouseUp(e: React.MouseEvent<SVGRectElement>) {
		if (selectedTransition) return
		if (variant === 'ghost') {
			dataDispatch(
				addState({
					name: data.name,
					position: data.position,
					size: data.size
				})
			)
			canvasDispatch(useStateNameId())
			toolbarDispatch(setBuildState(false))
		} else if (buildTransition) {
			if (ghostTransition.startState) {
				if (ghostTransition.startState === data.id) return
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

	const path = `M ${data.position.x + data.size.width / 2} ${data.position.y -
		50} L ${data.position.x + data.size.width / 2} ${data.position.y - 2}`
	return (
		<g className={rootClassName}>
			<rect
				className={className}
				width={data.size.width}
				height={data.size.height}
				x={data.position.x}
				y={data.position.y}
				onClick={handleClick}
				onMouseUp={handleMouseUp}
				onMouseDown={handleMouseDown}
				onMouseMove={handleMouseMove}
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
						d={path}
						markerEnd="url(#arrowHead)"
					/>
				</React.Fragment>
			)}
			{isFinal && (
				<rect
					className={classes.final}
					width={data.size.width + 8}
					height={data.size.height + 8}
					x={data.position.x - 4}
					y={data.position.y - 4}
				/>
			)}
			{variant !== 'ghost' && (
				<React.Fragment>
					<circle
						className={classes.transition}
						r={12}
						cx={data.position.x + data.size.width}
						cy={data.position.y + data.size.height}
						onMouseDown={handleIconMouseDown}
					/>
					<TransitionIcon
						x={data.position.x + data.size.width - 12}
						y={data.position.y + data.size.height - 12}
						width={24}
						height={24}
						color="action"
						className={classes.transitionIcon}
					/>
				</React.Fragment>
			)}
		</g>
	)
}

export default State
