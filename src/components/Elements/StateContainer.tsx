import * as React from 'react'
import { useDispatch, useMappedState } from 'redux-react-hook'

import useDrag from '../../hooks/useDrag'
import useTextSize from '../../hooks/useTextSize'
import Position from '../../interfaces/Position'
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
	const dispatch = useDispatch()
	const handleUpdate = (state: Partial<IState>) =>
		Actions.updateState(id, state)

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
				transitionNameId: state.canvas.transitionNameId,
				cursor: state.canvas.cursor,
				offset: state.canvas.offset,
				scale: state.canvas.scale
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
		cursor,
		offset,
		scale
	} = useMappedState(mapState)

	const textRef = useTextSize(data.name, handleUpdate)
	React.useLayoutEffect(() => {
		if (!isDragging) return

		const position: Position = {
			x: (1 / scale) * (cursor.x - offset.x),
			y: (1 / scale) * (cursor.y - offset.y)
		}
		dispatch(Actions.updateState(id, { position }))
	}, [isDragging, cursor])

	const handleClick = React.useCallback(() => {
		if (buildTransition || isDragging) return
		dispatch(Actions.selectState(id))
		dispatch(Actions.setInput(data.name))
	}, [data.name])

	const handleMouseDown = React.useCallback(
		(e: React.MouseEvent<SVGCircleElement>) => {
			console.log('k')
			e.preventDefault()
			if (selectedTransition || buildTransition) return
			setDragging(true)
		},
		[selectedTransition, buildTransition]
	)

	const handleMouseUp = React.useCallback(
		(e: React.MouseEvent<SVGCircleElement>) => {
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
			}
		},
		[selectedTransition, buildTransition, ghostTransition, transitionNameId]
	)

	const handleIconMouseDown = React.useCallback(
		(e: React.MouseEvent<SVGCircleElement>) => {
			e.preventDefault()
			dispatch(Actions.updateGhostTransition({ startState: id }))
			dispatch(Actions.setBuildTransition(true))
		},
		[]
	)
	return (
		<State
			ref={textRef}
			data={data}
			isInitial={isInitial}
			isFinal={isFinal}
			isSelected={isSelected}
			hasError={hasError}
			hasTransitionSelected={hasTransitionSelected}
			onClick={handleClick}
			onMouseDown={handleMouseDown}
			onMouseUp={handleMouseUp}
		/>
	)
}

export default StateContainer
