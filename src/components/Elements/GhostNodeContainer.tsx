import * as React from 'react'
import { batch, useDispatch, useSelector } from 'react-redux'

import useAlgorithmPosition from '../../hooks/useAlgorithmPosition'
import useTextSize from '../../hooks/useTextSize'

import { Actions, ReduxState } from '../../reducers'
import Node from './Node'

const { addNode, setBuildNode, updateGhostNode } = Actions

interface GhostNodeProps {
	canvasRef: React.RefObject<SVGSVGElement>
}

/**
 * Ghost state shown when drawing new state on canvas
 * Uses mouse cursor for position
 *
 * @returns
 */
function GhostNodeContainer(props: GhostNodeProps) {
	const { canvasRef } = props
	const dispatch = useDispatch()

	const { show, data, type } = useSelector((state: ReduxState) => ({
		show: state.algorithmCanvas.buildNode,
		data: state.algorithmData.present.ghostNode,
		type: state.toolbar.buildStateType || 'default'
	}))

	const position = useAlgorithmPosition(canvasRef, show)
	console.log(position)
	const handleTextChange = React.useCallback(
		(size: number) => dispatch(updateGhostNode({ width: size })),
		[dispatch]
	)

	const textRef = useTextSize(data.name, handleTextChange)

	// Create new node
	const handleMouseUp = React.useCallback(() => {
		batch(() => {
			dispatch(
				addNode({
					position,
					name: data.name,
					width: data.width,
					height: data.height,
					params: data.params,
					resultType: data.resultType
				})
			)

			dispatch(setBuildNode(false))
		})
	}, [dispatch, position, type, data.name, data.params, data.resultType])

	if (!show) return null

	return (
		<Node
			ref={textRef}
			data={{ ...data, position }}
			isGhost={true}
			onMouseUp={handleMouseUp}
		/>
	)
}

export default GhostNodeContainer
