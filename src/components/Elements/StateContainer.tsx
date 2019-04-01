import * as React from 'react'
import { useDispatch, useMappedState } from 'redux-react-hook'

import CursorContext from '../../hooks/CursorContext'
import useDrag from '../../hooks/useDrag'
import useTextSize from '../../hooks/useTextSize'
import Position from '../../interfaces/Position'
import IState, { StateType } from '../../interfaces/State'
import { Actions as CanvasActions } from '../../state/canvas'
import { Actions as DataActions } from '../../state/data'
import { Actions as ToolbarActions } from '../../state/toolbar'
import { hasStateError } from '../../utils/errors'

import { Actions, State as ReduxState } from '../../reducers'
import State from './State'
import ITransition from '../../interfaces/Transition'

interface Props {
	id: string
}
interface StateProps {
	data: IState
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

function StateContainer(props: Props) {
	const { id } = props
	const { position: cursor, offset, scale } = React.useContext(CursorContext)
	const [isDragging, setDragging] = useDrag()
	const [isMoving, setMoving] = React.useState(false)
	const dispatch = useDispatch()
	const handleUpdate = (state: Partial<IState>) => {
		Actions.updateState(id, state)
	}
	// const textRef = useTextSize(handleUpdate)

	const mapState = React.useCallback(
		(state: ReduxState) => {
			const id = props.id
			let hasTransitionSelected = false

			if (!!state.canvas.selectedTransition) {
				const t =
					state.data.transitions[state.canvas.selectedTransition]
				hasTransitionSelected = t.startState === id || t.endState === id
			}

			return {
				data: state.data.states[id],
				isSelected: id === state.canvas.selectedState,
				isInitial: state.data.initialStates.includes(id),
				isFinal: state.data.finalStates.includes(id),
				hasTransitionSelected,
				hasError: hasStateError(
					state.data.states,
					state.data.states[id]
				),
				buildTransition: state.toolbar.buildTransition,
				selectedTransition: state.canvas.selectedTransition,
				ghostTransition: state.canvas.ghostTransition,
				transitionNameId: state.canvas.transitionNameId
			}
		},
		[props.id]
	)

	const {
		data,
		isSelected,
		isInitial,
		isFinal,
		hasTransitionSelected,
		hasError,
		buildTransition,
		selectedTransition,
		ghostTransition,
		transitionNameId
	} = useMappedState(mapState)

	React.useLayoutEffect(() => {
		const position: Position = {
			x: (1 / scale) * (cursor.x - offset.x),
			y: (1 / scale) * (cursor.y - offset.y)
		}
		if (isDragging && isMoving) {
			dispatch(Actions.updateState(id, { position }))
		}
	}, [isDragging, cursor, isMoving])

	function handleClick() {
		if (buildTransition) return
		dispatch(Actions.selectState(id))
		dispatch(Actions.setInput(data.name))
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
		if (buildTransition) {
			if (ghostTransition.startState) {
				dispatch(
					Actions.addTransition({
						...ghostTransition,
						name: ghostTransition.name + transitionNameId,
						endState: id
					})
				)

				dispatch(Actions.useTransitionNameId())
				dispatch(Actions.updateGhostTransition({ startState: '' }))
				dispatch(Actions.setBuildTransition(false))
			} else {
				dispatch(Actions.updateGhostTransition({ startState: id }))
			}
		} else {
			setDragging(false)
			setMoving(false)
		}
	}

	function handleIconMouseDown(e: React.MouseEvent<SVGCircleElement>) {
		e.preventDefault()
		dispatch(Actions.updateGhostTransition({ startState: id }))
		dispatch(Actions.setBuildTransition(true))
	}

	return (
		<State
			// ref={textRef}
			data={data}
			isInitial={isInitial}
			isFinal={isFinal}
			isSelected={isSelected}
			hasError={hasError}
			hasTransitionSelected={hasTransitionSelected}
			onClick={handleClick}
			onMouseDown={handleMouseDown}
			onMouseMove={handleMouseMove}
			onMouseUp={handleMouseUp}
		/>
	)
}

export default StateContainer
