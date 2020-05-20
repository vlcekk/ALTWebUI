import React, { useCallback } from 'react'
import { useDispatch, useSelector, batch } from 'react-redux'

import ParamNode from './ParamNode'
import { AlibType } from '../../../interfaces/Algorithms'
import { Actions, ReduxState } from '../../../reducers'

const { updateGhostEdge, setBuildEdge, addEdge } = Actions

export interface ParamNodeContainerProps {
	nodeId: string
	paramIndex?: number
	x: number
	y: number
	name?: string
	type: AlibType
}

const ParamNodeContainer = (props: ParamNodeContainerProps) => {
	const { nodeId, paramIndex } = props

	const isOutput = paramIndex === undefined

	const dispatch = useDispatch()
	const { edges, ghostEdge, buildEdge, hasError, cursorMode } = useSelector(
		(state: ReduxState) => ({
			edges: state.algorithmData.present.edges,
			ghostEdge: state.algorithmToolbar.ghostEdge,
			buildEdge: state.algorithmCanvas.buildEdge,
			hasError: state.algorithmData.present.incompatibleEdges.some(
				(edge) =>
					(edge.startNodeId === nodeId && paramIndex === undefined) ||
					(edge.endNodeId === nodeId &&
						edge.endParamIndex === paramIndex)
			),
			cursorMode: state.algorithmCanvas.cursorMode
		})
	)

	const handleMouseDown = useCallback(
		() => {
			if (buildEdge || cursorMode === 'move') return

			batch(() => {
				dispatch(setBuildEdge(true))
				dispatch(
					updateGhostEdge(
						isOutput
							? {
									startNodeId: nodeId,
									endNodeId: ''
							  }
							: {
									endNodeId: nodeId,
									endParamIndex: paramIndex,
									startNodeId: ''
							  }
					)
				)
			})
		},
		[dispatch, nodeId, paramIndex, isOutput, buildEdge, cursorMode]
	)

	const handleInputMouseUp = useCallback(
		(e: React.MouseEvent) => {
			e.stopPropagation()

			if (
				ghostEdge.startNodeId === nodeId ||
				ghostEdge.endNodeId ||
				edges.some(
					(edge) =>
						edge.endNodeId === nodeId &&
						edge.endParamIndex === paramIndex
				)
			)
				return

			batch(() => {
				dispatch(setBuildEdge(false))
				dispatch(
					addEdge({
						...ghostEdge,
						endNodeId: nodeId,
						endParamIndex: paramIndex!
					})
				)
			})
		},
		[dispatch, ghostEdge, nodeId, edges, paramIndex]
	)

	const handleOutputMouseUp = useCallback(
		(e: React.MouseEvent) => {
			e.stopPropagation()
			// return if mouseup occured on the same node type
			if (
				ghostEdge.endNodeId === nodeId ||
				// return if the edge already has a startNode selected
				ghostEdge.startNodeId ||
				// return if the edge already exists
				edges.some(
					(edge) =>
						edge.startNodeId === nodeId &&
						edge.endNodeId === ghostEdge.endNodeId &&
						edge.endParamIndex === ghostEdge.endParamIndex
				)
			)
				return

			// stop building edge and create a new edge
			batch(() => {
				dispatch(setBuildEdge(false))
				dispatch(
					addEdge({
						...ghostEdge,
						startNodeId: nodeId,
						endParamIndex: ghostEdge.endParamIndex
					})
				)
			})
		},
		[dispatch, ghostEdge, nodeId, edges]
	)

	const handleMouseUp = useCallback(
		isOutput ? handleOutputMouseUp : handleInputMouseUp,
		[isOutput, handleOutputMouseUp, handleInputMouseUp]
	)

	return (
		<ParamNode
			{...props}
			onMouseDown={handleMouseDown}
			onMouseUp={handleMouseUp}
			error={hasError}
		/>
	)
}

export default ParamNodeContainer
