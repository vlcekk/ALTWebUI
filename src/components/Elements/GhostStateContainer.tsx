import * as React from 'react'
import { useDispatch, useMappedState } from 'redux-react-hook'

import usePosition from '../../hooks/usePosition'
import useTextSize from '../../hooks/useTextSize'

import { Actions, State as ReduxState } from '../../reducers'
import State from './State'

function GhostStateContainer() {
	const dispatch = useDispatch()

	const mapState = React.useCallback(
		(state: ReduxState) => ({
			stateNameId: state.canvas.stateNameId,
			show: state.toolbar.buildState,
			data: state.canvas.ghostState,
			type: state.toolbar.buildStateType || 'default'
		}),
		[]
	)

	const { stateNameId, show, data, type } = useMappedState(mapState)
	const position = usePosition(show)
	const textRef = useTextSize(data.name, Actions.updateGhostState)

	function handleMouseUp(e: React.MouseEvent<SVGCircleElement>) {
		dispatch(
			Actions.addState(
				{
					name: data.name + stateNameId,
					position,
					size: data.size
				},
				type
			)
		)

		dispatch(Actions.useStateNameId())
		dispatch(Actions.setBuildState(false))
	}

	if (!show) return null

	return (
		<State
			ref={textRef}
			data={{
				...data,
				name: data.name + stateNameId,
				position
			}}
			isInitial={type === 'initial'}
			isFinal={type === 'final'}
			isGhost={true}
			onMouseUp={handleMouseUp}
		/>
	)
}

export default GhostStateContainer
