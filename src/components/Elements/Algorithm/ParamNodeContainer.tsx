import React, { useCallback, useState } from 'react'
import { useDispatch, useSelector, batch } from 'react-redux'

import ParamNode from './ParamNode'
import { AlibType } from '../../../interfaces/Algorithms'
import { Actions, ReduxState } from '../../../reducers'
import AlgorithmEdge from '../../../interfaces/AlgorithmEdge'
import useTextSize from '../../../hooks/useTextSize'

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
	const { nodeId, type, paramIndex, name } = props

	const isOutput = paramIndex === undefined

	const dispatch = useDispatch()
	const { edges, ghostEdge, buildEdge } = useSelector(
		(state: ReduxState) => ({
			edges: state.algorithmData.present.edges,
			ghostEdge: state.algorithmData.present.ghostEdge,
			buildEdge: state.algorithmCanvas.buildEdge,
		})
	)
	const [labelWidth, setLabelWidth] = useState<number>(50)

	const handleTextSizeChange = useCallback(
		(size: number) => setLabelWidth(size),
		[setLabelWidth]
	)

	const handleMouseDown = useCallback(() => {
		if (buildEdge) return

		batch(() => {
			dispatch(setBuildEdge(true))
			dispatch(
				updateGhostEdge(
					isOutput
						? {
								startNodeId: nodeId,
								endNodeId: '',
								endParamIndex: -1,
								type,
						  }
						: {
								endNodeId: nodeId,
								endParamIndex: paramIndex,
								startNodeId: '',
								type,
						  }
				)
			)
		})
	}, [dispatch, nodeId, paramIndex, type, isOutput, buildEdge])

	const handleInputMouseUp = useCallback(
		(e: React.MouseEvent) => {
			
			e.stopPropagation()
			if (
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
						endParamIndex: paramIndex!,
					})
				)
			})
		},
		[dispatch, ghostEdge, nodeId, edges]
	)

	const handleOutputMouseUp = useCallback(
		(e: React.MouseEvent) => {
			e.stopPropagation()
			// return if mouseup occured on the same node type
			if (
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
						endParamIndex: ghostEdge.endParamIndex,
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

	const textRef = useTextSize((name ?? '') + type, handleTextSizeChange)

	return (
		<ParamNode
			{...props}
			onMouseDown={handleMouseDown}
			onMouseUp={handleMouseUp}
			textRef={textRef}
			labelWidth={labelWidth}
		/>
	)
}

export default ParamNodeContainer
