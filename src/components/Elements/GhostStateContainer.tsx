import * as React from 'react'
import { useDispatch, useMappedState } from 'redux-react-hook'

import useTextSize from '../../hooks/useTextSize'
import Position from '../../interfaces/Position'

import { Actions, State as ReduxState } from '../../reducers'
import State from './State'

function GhostStateContainer() {
	const dispatch = useDispatch()

	const mapState = React.useCallback(
		(state: ReduxState) => ({
			cursor: state.canvas.cursor,
			scale: state.canvas.scale,
			offset: state.canvas.offset,
			stateNameId: state.canvas.stateNameId,
			show: state.toolbar.buildState,
			data: state.canvas.ghostState,
			type: state.toolbar.buildStateType || 'default'
		}),
		[]
	)

	const {
		cursor,
		scale,
		offset,
		stateNameId,
		show,
		data,
		type
	} = useMappedState(mapState)
	const textRef = useTextSize(data.name, Actions.updateGhostState)
	React.useLayoutEffect(() => {
		if (!show) return

		const position: Position = {
			x: (1 / scale) * (cursor.x - offset.x),
			y: (1 / scale) * (cursor.y - offset.y)
		}
		dispatch(Actions.updateGhostState({ position }))
	}, [cursor, show])

	function handleMouseUp(e: React.MouseEvent<SVGCircleElement>) {
		dispatch(
			Actions.addState(
				{
					name: data.name + stateNameId,
					position: data.position,
					size: data.size
				},
				type
			)
		)

		dispatch(Actions.useStateNameId())
		dispatch(Actions.setBuildState(false))
	}

	if (!show) return null
	console.log(show)

	return (
		<State
			ref={textRef}
			data={{
				...data,
				name: data.name + stateNameId
			}}
			isInitial={type === 'initial'}
			isFinal={type === 'final'}
			onMouseUp={handleMouseUp}
		/>
	)
}

export default GhostStateContainer
