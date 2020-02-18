import * as React from 'react'
import { batch, useDispatch, useSelector } from 'react-redux'

import useAlgorithmPosition from '../../hooks/useAlgorithmPosition'
import useTextSize from '../../hooks/useTextSize'

import { Actions, ReduxState } from '../../reducers'
import Node from './Node'

const {
	addNode,
	setBuildState,
	updateGhostState
} = Actions

/**
 * Ghost state shown when drawing new state on canvas
 * Uses mouse cursor for position
 *
 * @returns
 */
function GhostNodeContainer() {
	const dispatch = useDispatch()

	const { show, data, type } = useSelector(
		(state: ReduxState) => ({
			show: state.toolbar.buildState,
			data: state.algorithmData.present.ghostNode,
			type: state.toolbar.buildStateType || 'default'
		})
	)

	const position = useAlgorithmPosition(show)

	const handleTextChange = React.useCallback(
		state => dispatch(updateGhostState(state)),
		[dispatch]
	)

	const textRef = useTextSize(data.name, handleTextChange)

	// Create new node
	const handleMouseUp = React.useCallback(() => {
		batch(() => {
			dispatch(
				addNode(
					{
            position,
						name: data.name,
            width: data.width,
            height: data.height,
            params: data.params,
            resultType: data.resultType
					}
				)
			)

			dispatch(setBuildState(false))
		})
	}, [dispatch, position, type, data.name, data.params, data.resultType])

	if (!show) return null

	return (
		<Node
			ref={textRef}
			data={{
        id: data.id,
        position,
        size: data.width,
        text: data.name
			}}
			isGhost={true}
			onMouseUp={handleMouseUp}
		/>
	)
}

export default GhostNodeContainer
