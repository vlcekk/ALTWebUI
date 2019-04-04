import * as React from 'react'
import { useDispatch, useMappedState } from 'redux-react-hook'

import Position from '../../interfaces/Position'
import ITransition from '../../interfaces/Transition'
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
			const id = props.id
			const transition = state.data.transitions[id]

			const hasReverseTransition = transition
				? Object.values(state.data.transitions).some(
						t =>
							t.startState === transition.endState &&
							t.endState === transition.startState
				  )
				: false

			return {
				data: transition,
				isSelected: state.canvas.selectedTransition === id,
				startState: transition
					? state.data.states[transition.startState]
					: undefined,
				endState: transition
					? state.data.states[transition.endState]
					: undefined,
				hasError: hasTransitionError(
					state.data.transitions,
					transition
				),
				hasReverseTransition,
				cursor: state.canvas.cursor,
				offset: state.canvas.offset,
				scale: state.canvas.scale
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
		cursor,
		offset,
		scale
	} = useMappedState(mapState)

	if (!startState || !endState) return null

	const handleClick = React.useCallback(() => {
		dispatch(Actions.selectTransition(data.id))
		dispatch(Actions.setInput(data.name))
	}, [data.id, data.name])

	return (
		<Transition
			data={data}
			startState={startState}
			endState={endState}
			isSelected={isSelected}
			hasReverseTransition={hasReverseTransition}
			hasError={hasError}
			onClick={handleClick}
		/>
	)
}

export default TransitionContainer
