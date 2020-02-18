import React from 'react'
import { useSelector } from 'react-redux'
// import useKeyBindings from '../hooks/useKeyBindings'
import Canvas from './Canvas'
import Node from './Elements/NodeContainer'
import Transition from './Elements/TransitionContainer'
import GhostNode from './Elements/GhostNodeContainer'
import GhostTransition from './Elements/GhostTransitionContainer'
import useAlgorithmCanvas from '../hooks/useAlgorithmCanvas'
import { ReduxState } from '../reducers'

const StateCanvas = () => {
	const { nodes, transitions, showGrid, scale, offset } = useSelector(
		(state: ReduxState) => ({
			nodes: state.algorithmData.present.nodes,
			transitions: state.stateData.present.transitions,
			showGrid: state.toolbar.grid,
			scale: state.stateCanvas.scale,
			offset: state.stateCanvas.offset
		})
	)

	// useKeyBindings()

	useAlgorithmCanvas()

	return (
		<Canvas showGrid={showGrid} scale={scale} offset={offset}>
			<GhostTransition />
			{Object.keys(transitions).map(id => (
				<Transition key={id} id={id} />
			))}
			<GhostNode />
			{nodes
				.valueSeq()
				.toArray()
				.map(({ id }) => (
					<Node key={id} id={id} />
				))}
		</Canvas>
	)
}

export default StateCanvas
