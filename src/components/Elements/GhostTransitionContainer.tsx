import * as React from 'react'
import { useMappedState } from 'redux-react-hook'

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
			buildTransition: state.toolbar.buildTransition,
			cursor: state.canvas.cursor,
			offset: state.canvas.offset,
			scale: state.canvas.scale
		}
	}, [])

	const {
		data,
		startState,
		cursor,
		offset,
		scale,
		buildTransition
	} = useMappedState(mapState)

	if (!startState || !buildTransition) return null

	const points = getEdgePointsCursor(startState, {
		x: (1 / scale) * (cursor.x - offset.x),
		y: (1 / scale) * (cursor.y - offset.y)
	})

	return <Transition data={data} {...points} isGhost={true} />
}

export default GhostTransitionContainer
