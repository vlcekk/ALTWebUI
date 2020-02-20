import * as React from 'react'
import { batch, useDispatch, useSelector } from 'react-redux'

import useStatePosition from '../../../hooks/useStatePosition'
import useTextSize from '../../../hooks/useTextSize'

import { Actions, ReduxState } from '../../../reducers'
import State from './State'

const {
	addState,
	incrementStateNameId,
	setBuildState,
	updateGhostState
} = Actions

interface GhostStateProps {
	canvasRef: React.RefObject<SVGSVGElement>
}

/**
 * Ghost state shown when drawing new state on canvas
 * Uses mouse cursor for position
 *
 * @returns
 */
function GhostStateContainer(props: GhostStateProps) {
	const { canvasRef } = props
	const dispatch = useDispatch()

	const { stateNameId, show, data, type } = useSelector(
		(state: ReduxState) => ({
			stateNameId: state.stateData.present.stateNameId,
			show: state.toolbar.buildState,
			data: state.stateData.present.ghostState,
			type: state.toolbar.buildStateType || 'default'
		})
	)

	const position = useStatePosition(canvasRef, show)

	const handleTextChange = React.useCallback(
		state => dispatch(updateGhostState(state)),
		[dispatch]
	)

	const textRef = useTextSize(data.text, handleTextChange)

	// Create new state on cursor and increase name auto generator counter
	const handleMouseUp = React.useCallback(() => {
		batch(() => {
			dispatch(
				addState(
					{
						text: data.text + stateNameId,
						position,
						size: data.size
					},
					type
				)
			)

			dispatch(incrementStateNameId())
			dispatch(setBuildState(false))
		})
	}, [dispatch, position, stateNameId, type, data.text, data.size])

	if (!show) return null

	return (
		<State
			ref={textRef}
			data={{
				...data,
				text: data.text + stateNameId,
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
