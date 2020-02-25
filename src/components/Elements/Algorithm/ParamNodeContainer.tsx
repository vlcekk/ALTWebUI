import React, { useCallback } from 'react'
import { useDispatch, useSelector, batch } from 'react-redux'

import ParamNode from './ParamNode'
import { AlibType } from '../../../interfaces/Algorithms'
import { Actions, ReduxState } from '../../../reducers'
import AlgorithmEdge from '../../../interfaces/AlgorithmEdge'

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
	const { nodeId, type, paramIndex } = props

	const isOutput = paramIndex === undefined

	const dispatch = useDispatch()
	const { edges, ghostEdge, buildEdge } = useSelector(
		(state: ReduxState) => ({
			edges: state.algorithmData.present.edges,
			ghostEdge: state.algorithmData.present.ghostEdge,
			buildEdge: state.algorithmCanvas.buildEdge
		})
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
								type
						  }
						: {
								endNodeId: nodeId,
								endParamIndex: paramIndex,
								startNodeId: '',
								type
						  }
				)
			)
		})
	}, [dispatch, nodeId, paramIndex, type, isOutput, buildEdge])

	const handleMouseUpFactory = (key: 'endNodeId' | 'startNodeId') => (
		e: React.MouseEvent
	) => {
		e.stopPropagation()
		// return if mouseup occured on the same node type
		if (ghostEdge[key]) return

		const newEdge: AlgorithmEdge = {
			...ghostEdge,
			[key]: nodeId,
			endParamIndex: isOutput ? ghostEdge.endParamIndex : paramIndex!
		}

		if (
			// return if the node originates and ends in the same node
			newEdge.startNodeId === newEdge.endNodeId ||
			// return if the node already exists
			edges.some(
				edge =>
					edge.startNodeId === newEdge.startNodeId &&
					edge.endNodeId === newEdge.endNodeId &&
					edge.endParamIndex === newEdge.endParamIndex
			)
		)
			return

		// stop building edge and create a new edge
		batch(() => {
			dispatch(setBuildEdge(false))
			dispatch(addEdge(newEdge))
		})
	}

	const handleMouseUp = useCallback(
		handleMouseUpFactory(isOutput ? 'startNodeId' : 'endNodeId'),
		[dispatch, ghostEdge, nodeId, isOutput, edges]
	)

	return (
		<ParamNode
			{...props}
			onMouseDown={handleMouseDown}
			onMouseUp={handleMouseUp}
		/>
	)
}

export default ParamNodeContainer
