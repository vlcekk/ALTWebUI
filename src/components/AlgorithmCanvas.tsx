import React, { useRef } from 'react'
import { useSelector } from 'react-redux'
// import useKeyBindings from '../hooks/useKeyBindings'
import Canvas from './Canvas'
import Node from './Elements/Algorithm/NodeContainer'
import Edge from './Elements/Algorithm/EdgeContainer'
import GhostNode from './Elements/Algorithm/GhostNodeContainer'
import GhostEdge from './Elements/Algorithm/GhostEdgeContainer'
import useAlgorithmCanvas from '../hooks/useAlgorithmCanvas'
import { ReduxState } from '../reducers'

const AlgorithmCanvas = () => {
	const { nodes, edges, showGrid, scale, offset } = useSelector(
		(state: ReduxState) => ({
			nodes: state.algorithmData.present.nodes,
			edges: state.algorithmData.present.edges,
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
			{edges
				.valueSeq()
				.toArray()
				.map(({ id }) => (
					<Edge key={id} id={id} canvasRef={canvasRef} />
				))}
			<GhostEdge canvasRef={canvasRef} />
			{nodes
				.valueSeq()
				.toArray()
				.map(({ id }) => (
					<Node key={id} id={id} canvasRef={canvasRef} />
				))}
			<GhostNode canvasRef={canvasRef} />
		</Canvas>
	)
}

export default AlgorithmCanvas
