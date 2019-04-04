import * as React from 'react'
import { useDispatch, useMappedState } from 'redux-react-hook'

import Position from '../../interfaces/Position'
import ITransition from '../../interfaces/Transition'
import { Actions, State as ReduxState } from '../../reducers'
import Transition from './Transition'

function GhostTransitionContainer() {
	const dispatch = useDispatch()

	const mapState = React.useCallback((state: ReduxState) => {
		const transition = state.canvas.ghostTransition
		return {
			data: transition,
			startState: transition
				? state.data.states[transition.startState]
				: undefined,
			cursor: state.canvas.cursor,
			offset: state.canvas.offset,
			scale: state.canvas.scale
		}
	}, [])

	const { data, startState, cursor, offset, scale } = useMappedState(mapState)

	if (!startState) return null

	return (
		<Transition
			data={data}
			startState={startState}
			endState={endState}
			isGhost={true}
		/>
	)
}

export default GhostTransitionContainer
