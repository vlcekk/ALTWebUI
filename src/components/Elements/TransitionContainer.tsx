import * as React from 'react'
import { useDispatch, useMappedState } from 'redux-react-hook'

import usePosition from '../../hooks/usePosition'
import { Actions, State as ReduxState } from '../../reducers'
import { getEdgePoints } from '../../utils/positioning'
import { hasTransitionError } from '../../utils/errors'
import Transition from './Transition'

interface Props {
	id: string
}

function TransitionContainer(props: Props) {
	const { id } = props
	const dispatch = useDispatch()

	const mapState = React.useCallback(
		(state: ReduxState) => {
			const transition = state.data.present.transitions[id]

			const hasReverseTransition = transition
				? Object.values(state.data.present.transitions).some(
						t =>
							t.startState === transition.endState &&
							t.endState === transition.startState
				  )
				: false

			const startState = transition
				? state.data.present.states[transition.startState]
				: undefined
			const endState = transition
				? state.data.present.states[transition.endState]
				: undefined

			const useLocalMove = [
				transition.startState,
				transition.endState
			].includes(state.canvas.positioningState)

			return {
				data: transition,
				isSelected: state.canvas.selectedTransition === id,
				startState,
				endState,
				hasError: hasTransitionError(
					state.data.present.transitions,
					transition
				),
				hasReverseTransition,
				cursorMode: state.canvas.cursorMode,
				positioningState: state.canvas.positioningState,
				useLocalMove
			}
		},
		[props.id]
	)

	const {
		data,
		startState,
		endState,
		hasReverseTransition,
		isSelected,
		hasError,
		cursorMode,
		positioningState,
		useLocalMove
	} = useMappedState(mapState)
	const position = usePosition(useLocalMove)

	if (!startState || !endState) return null

	const handleClick = React.useCallback(() => {
		if (cursorMode !== 'select') return
		dispatch(Actions.selectTransition(data.id))
		dispatch(Actions.setInput(data.name))
	}, [data.id, data.name, cursorMode])

	if (useLocalMove) {
		if (startState.id === positioningState) {
			startState.position = position
		} else {
			endState.position = position
		}
	}
	const points = getEdgePoints(startState, endState)

	return (
		<Transition
			data={data}
			{...points}
			isSelected={isSelected}
			isIdentity={data.startState === data.endState}
			hasReverseTransition={hasReverseTransition}
			hasError={hasError}
			onClick={handleClick}
		/>
	)
}

export default TransitionContainer
