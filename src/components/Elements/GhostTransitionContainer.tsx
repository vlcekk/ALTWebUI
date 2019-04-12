import * as React from 'react'
import { useMappedState } from 'redux-react-hook'

import usePosition from '../../hooks/usePosition'
import { State as ReduxState } from '../../reducers'
import { getEdgePointsCursor } from '../../utils/positioning'
import Transition from './Transition'

function GhostTransitionContainer() {
	const mapState = React.useCallback((state: ReduxState) => {
		const transition = state.canvas.ghostTransition
		return {
			data: {
				...transition,
				name: transition.name + state.canvas.transitionNameId
			},
			startState: transition
				? state.data.present.states[transition.startState]
				: undefined,
			buildTransition: state.toolbar.buildTransition
		}
	}, [])

	const { data, startState, buildTransition } = useMappedState(mapState)

	const position = usePosition(buildTransition)
	if (!startState || !buildTransition) return null

	const points = getEdgePointsCursor(startState, position)

	return <Transition data={data} {...points} isGhost={true} offset={0} />
}

export default GhostTransitionContainer
