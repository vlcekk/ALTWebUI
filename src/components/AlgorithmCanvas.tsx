import React, { useRef } from 'react'
import { useSelector } from 'react-redux'
// import useKeyBindings from '../hooks/useKeyBindings'
import Canvas from './Canvas'
import Node from './Elements/Algorithm/NodeContainer'
import Transition from './Elements/Automaton/TransitionContainer'
import GhostNode from './Elements/Algorithm/GhostNodeContainer'
import GhostTransition from './Elements/Automaton/GhostTransitionContainer'
import useAlgorithmCanvas from '../hooks/useAlgorithmCanvas'
import { ReduxState } from '../reducers'

const AlgorithmCanvas = () => {
	const { nodes, transitions, showGrid, scale, offset } = useSelector(
		(state: ReduxState) => ({
			nodes: state.algorithmData.present.nodes,
			transitions: state.stateData.present.transitions,
			showGrid: state.toolbar.grid,
			scale: state.algorithmCanvas.scale,
			offset: state.algorithmCanvas.offset
		})
	)

	const canvasRef = useRef<SVGSVGElement>(null)

	// useKeyBindings()

	useAlgorithmCanvas(canvasRef)

	return (
		<Canvas
			ref={canvasRef}
			showGrid={showGrid}
			scale={scale}
			offset={offset}
		>
			<GhostTransition canvasRef={canvasRef} />
			{Object.keys(transitions).map(id => (
				<Transition key={id} id={id} canvasRef={canvasRef} />
			))}
			<GhostNode canvasRef={canvasRef} />
			{nodes
				.valueSeq()
				.toArray()
				.map(({ id }) => (
					<Node key={id} id={id} canvasRef={canvasRef} />
				))}
		</Canvas>
	)
}

export default AlgorithmCanvas
