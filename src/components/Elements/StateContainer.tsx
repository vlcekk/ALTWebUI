import * as React from 'react'
import { batch, useActions, useSelector } from 'react-redux'

import useDrag from '../../hooks/useDrag'
import usePosition from '../../hooks/usePosition'
import useTextSize from '../../hooks/useTextSize'
import IState from '../../interfaces/State'
import { hasStateError } from '../../utils/errors'

import { Actions, State as ReduxState } from '../../reducers'
import State from './State'

interface Props {
	id: string
}

function StateContainer(props: Props) {
	const { id } = props
	const [isDragging, setDragging] = useDrag()
	const [isMoving, setMoving] = React.useState(false)
	const actions = useActions(Actions, [])
	const handleUpdate = React.useCallback(
		(state: Partial<IState>) => actions.updateState(id, state),
		[actions, id]
	)

	const state = useSelector(
		(state: ReduxState) => {
			const id = props.id
			let hasTransitionSelected = false

			if (!!state.canvas.selectedTransition) {
				const t =
					state.data.present.transitions[
						state.canvas.selectedTransition
					]
				if (t) {
					hasTransitionSelected =
						t.startState === id || t.endState === id
				}
			}

			return {
				data: state.data.present.states[id],
				isSelected: id === state.canvas.selectedState,
				isInitial: state.data.present.initialStates.includes(id),
				isFinal: state.data.present.finalStates.includes(id),
				hasTransitionSelected,
				hasError: hasStateError(
					state.data.present.states,
					state.data.present.states[id]
				),
				buildTransition: state.toolbar.buildTransition,
				selectedTransition: state.canvas.selectedTransition,
				ghostTransition: state.canvas.ghostTransition,
				transitionNameId: state.canvas.transitionNameId,
				cursorMode: state.canvas.cursorMode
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
		transitionNameId,
		cursorMode
	} = state

	const useLocalMove = isDragging && isMoving
	const position = usePosition(useLocalMove)
	const textRef = useTextSize(data.name, handleUpdate, false)

	const handleClick = React.useCallback(
		(e: React.MouseEvent<SVGCircleElement>) => {
			e.nativeEvent.stopImmediatePropagation()
		},
		[]
	)

	const handleMouseMove = React.useCallback(
		(e: React.MouseEvent<SVGCircleElement>) => {
			e.preventDefault()
			if (cursorMode !== 'select') return
			if (isDragging) {
				setMoving(true)
				actions.setPositioningState(id)
			}
		},
		[actions, id, cursorMode, isDragging]
	)

	const handleMouseDown = React.useCallback(
		(e: React.MouseEvent<SVGCircleElement>) => {
			e.preventDefault()
			e.nativeEvent.stopImmediatePropagation()
			if (cursorMode !== 'select') return
			if (selectedTransition || buildTransition) return
			setDragging(true)
		},
		[setDragging, cursorMode, selectedTransition, buildTransition]
	)

	const handleMouseUp = React.useCallback(
		(e: React.MouseEvent<SVGCircleElement>) => {
			if (cursorMode !== 'select') return
			if (buildTransition) {
				if (ghostTransition.startState) {
					batch(() => {
						actions.addTransition({
							...ghostTransition,
							name: ghostTransition.name + transitionNameId,
							endState: id
						})

						actions.useTransitionNameId()
						actions.updateGhostTransition({ startState: '' })

						actions.setBuildTransition(false)
					})
				} else {
					actions.updateGhostTransition({ startState: id })
				}
			} else if (isMoving) {
				setDragging(false)
				setMoving(false)
				batch(() => {
					actions.setPositioningState('')
					actions.updateState(id, { position })
				})
			} else {
				batch(() => {
					actions.selectState(id)
					actions.setInput(data.name)
				})
			}
		},
		[
			id,
			data.name,
			actions,
			cursorMode,
			isMoving,
			setDragging,
			buildTransition,
			ghostTransition,
			transitionNameId,
			position
		]
	)

	return (
		<State
			ref={textRef}
			data={useLocalMove ? { ...data, position } : data}
			isInitial={isInitial}
			isFinal={isFinal}
			isSelected={isSelected}
			hasError={hasError}
			hasTransitionSelected={hasTransitionSelected}
			buildTransition={buildTransition}
			showOverlay={
				cursorMode === 'select' &&
				(!buildTransition || ghostTransition.startState === id)
			}
			onMouseDown={handleMouseDown}
			onMouseUp={handleMouseUp}
			onMouseMove={handleMouseMove}
			onClick={handleClick}
		/>
	)
}

export default StateContainer
