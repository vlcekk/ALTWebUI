import React, { useCallback } from 'react'
import { useDispatch, useSelector, batch } from 'react-redux'

import ParamNode from './ParamNode'
import { AlibType } from '../../../interfaces/Algorithms'
import { Actions, ReduxState } from '../../../reducers'

const { updateGhostEdge, setBuildEdge, addEdge } = Actions

export interface ParamNodeContainerProps {
	nodeId: string
	x: number
	y: number
	name?: string
	type: AlibType
	isOutput?: boolean
}

const ParamNodeContainer = (props: ParamNodeContainerProps) => {
	const { name, nodeId, isOutput, type } = props
	const dispatch = useDispatch()
	const { ghostEdge, buildEdge } = useSelector((state: ReduxState) => ({
		ghostEdge: state.algorithmData.present.ghostEdge,
		buildEdge: state.algorithmCanvas.buildEdge
	}))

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
								endParamName: '',
								type
						  }
						: {
								endNodeId: nodeId,
								endParamName: name,
								startNodeId: '',
								type
						  }
				)
			)
		})
	}, [dispatch, nodeId, name, type, isOutput, buildEdge])

	const handleMouseUpFactory = (key: 'endNodeId' | 'startNodeId') => () => {
		if (ghostEdge[key]) return

		batch(() => {
			dispatch(setBuildEdge(false))
			dispatch(
				addEdge({
					...ghostEdge,
					[key]: nodeId,
					endParamName: isOutput ? ghostEdge.endParamName : name ?? ''
				})
			)
		})
	}

	const handleMouseUp = useCallback(
		handleMouseUpFactory(isOutput ? 'startNodeId' : 'endNodeId'),
		[dispatch, ghostEdge, nodeId, isOutput]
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
