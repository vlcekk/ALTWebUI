import * as React from 'react'
import { connect, MapStateToProps, MapDispatchToProps } from 'react-redux'
import { bindActionCreators } from 'redux'

import CanvasContext from '../../hooks/CanvasContext'
import CursorContext from '../../hooks/CursorContext'
import useDrag from '../../hooks/useDrag'
import Position from '../../interfaces/Position'
import IState, { StateType } from '../../interfaces/State'
import { Actions as CanvasActions } from '../../state/canvas'
import { Actions as DataActions } from '../../state/data'
import { Actions as ToolbarActions } from '../../state/toolbar'
import { hasStateError } from '../../utils/errors'

import { State as ReduxState } from '../../reducers'
import State from './State'
import ITransition from '../../interfaces/Transition'

const {
	selectState,
	useTransitionNameId,
	updateGhostTransition
} = CanvasActions
const { addState, updateState, addTransition } = DataActions
const { setBuildState, setBuildTransition, setInput } = ToolbarActions

interface Props {
	id: string
	type?: StateType
}
interface StateProps {
	data?: IState
	isSelected: boolean
	isInitial: boolean
	isFinal: boolean
	hasTransitionSelected: boolean
	hasError: boolean
	buildTransition: boolean
	selectedTransition: string
	ghostTransition: ITransition
	transitionNameId: number
}
interface DispatchProps {
	selectState: typeof selectState
	useTransitionNameId: typeof useTransitionNameId
	updateGhostTransition: typeof updateGhostTransition
	addState: typeof addState
	updateState: typeof updateState
	addTransition: typeof addTransition
	setBuildState: typeof setBuildState
	setBuildTransition: typeof setBuildTransition
	setInput: typeof setInput
}

function StateContainer(props: Props & StateProps & DispatchProps) {
	const { position: cursor, offset, scale } = React.useContext(CursorContext)
	const [isDragging, setDragging] = useDrag()
	const [isMoving, setMoving] = React.useState(false)

	if (!props.data) return null

	const textRef = React.createRef<SVGTextElement>()

	React.useLayoutEffect(() => {
		const position: Position = {
			x: (1 / scale) * (cursor.x - offset.x),
			y: (1 / scale) * (cursor.y - offset.y)
		}
		if (isDragging && isMoving) {
			if (!props.data) return
			props.updateState(props.data.id, { ...props.data, position })
		}
	}, [isDragging, cursor, isMoving])

	React.useLayoutEffect(() => {
		if (textRef.current) {
			const rect = textRef.current.getBoundingClientRect()
			let size = rect.width > rect.height ? rect.width : rect.height
			size = size / 2
			if (!props.data) return
			props.updateState(props.data.id, { ...props.data, size })
		}
	}, [props.data.name, textRef.current])

	function handleClick() {
		if (props.buildTransition) return
		if (!props.data) return
		props.selectState(props.data.id)
		props.setInput(props.data.name)
	}

	function handleMouseDown(e: React.MouseEvent<SVGCircleElement>) {
		e.preventDefault()
		if (props.selectedTransition || props.buildTransition) return
		setDragging(true)
	}

	function handleMouseMove(e: React.MouseEvent<SVGCircleElement>) {
		e.preventDefault()
		if (isDragging) {
			setMoving(true)
		}
	}

	function handleMouseUp(e: React.MouseEvent<SVGCircleElement>) {
		if (props.selectedTransition) return
		if (!props.data) return
		if (props.buildTransition) {
			if (props.ghostTransition.startState) {
				props.addTransition({
					...props.ghostTransition,
					name: props.ghostTransition.name + props.transitionNameId,
					endState: props.data.id
				})

				props.useTransitionNameId()
				props.updateGhostTransition({ startState: '' })
				props.setBuildTransition(false)
			} else {
				props.updateGhostTransition({ startState: props.data.id })
			}
		} else {
			setDragging(false)
			setMoving(false)
		}
	}

	function handleIconMouseDown(e: React.MouseEvent<SVGCircleElement>) {
		e.preventDefault()
		if (!props.data) return
		props.updateGhostTransition({ startState: props.data.id })
		props.setBuildTransition(true)
	}

	return (
		<State
			data={props.data}
			isInitial={props.isInitial}
			isFinal={props.isFinal}
			isSelected={props.isSelected}
			hasError={props.hasError}
			hasTransitionSelected={props.hasTransitionSelected}
			onClick={handleClick}
			onMouseDown={handleMouseDown}
			onMouseMove={handleMouseMove}
			onMouseUp={handleMouseUp}
		/>
	)
}

const mapStateToProps: MapStateToProps<StateProps, Props, ReduxState> = (
	state,
	ownProps
) => {
	const id = ownProps.id
	let hasTransitionSelected = false

	if (!!state.canvas.selectedTransition) {
		const t = state.data.transitions[state.canvas.selectedTransition]
		hasTransitionSelected = t.startState === id || t.endState === id
	}

	return {
		data: state.data.states[id],
		isSelected: id === state.canvas.selectedState,
		isInitial: state.data.initialStates.includes(id),
		isFinal: state.data.finalStates.includes(id),
		hasTransitionSelected,
		hasError: hasStateError(state.data.states, state.data.states[id]),
		buildTransition: state.toolbar.buildTransition,
		selectedTransition: state.canvas.selectedTransition,
		ghostTransition: state.canvas.ghostTransition,
		transitionNameId: state.canvas.transitionNameId
	}
}

const mapDispatchToProps: MapDispatchToProps<DispatchProps, Props> = dispatch =>
	bindActionCreators(
		{
			selectState,
			useTransitionNameId,
			updateGhostTransition,
			addState,
			updateState,
			addTransition,
			setBuildState,
			setBuildTransition,
			setInput
		},
		dispatch
	)

export default connect(
	mapStateToProps,
	mapDispatchToProps
)(StateContainer)
