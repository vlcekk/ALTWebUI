import * as React from 'react'
import { batch, useDispatch, useSelector } from 'react-redux'

import useDrag from '../../../hooks/useDrag'
import useAlgorithmPosition from '../../../hooks/useAlgorithmPosition'
import useTextSize from '../../../hooks/useTextSize'

import { Actions, ReduxState } from '../../../reducers'
import Node from './Node'
import { add, subtract, normalize } from '../../../interfaces/Position'
import { cursorPositionOnCanvas } from '../../../utils/positioning'
import AlgorithmNode from '../../../interfaces/AlgorithmNode'
import importData from '../../../utils/import/txt-fit'
import positionLayer from '../../../utils/positioning/layered'
import positionForce from '../../../utils/positioning/force'

const {
	updateNode,
	setPositioningNode,
	selectNode,
	setMouseDownOffset,
	setStringDialogOpen,
	setStatemakerOpen,
	set
} = Actions

interface Props {
	/** State id used to get state data */
	id: string
	canvasRef: React.RefObject<SVGSVGElement>
}

/**
 * Selects attributes from state
 *
 * @param {string} id Selected node's id
 */
const nodeSelector = (id: string) => (state: ReduxState) => {
	let hasTransitionSelected = false

	// If there's selected transition
	if (!!state.stateCanvas.selectedEdge) {
		const t =
			state.stateData.present.transitions[state.stateCanvas.selectedEdge]
		// Mark if selected tansition leads from or to this state
		if (t) {
			hasTransitionSelected = t.startState === id || t.endState === id
		}
	}

	return {
		data: state.algorithmData.present.nodes.get(id, {
			id: '',
			height: 0,
			width: 0,
			name: '',
			params: [],
			position: { x: 0, y: 0 },
			resultType: '',
			nodeType: 'algorithm',
			value: ''
		} as AlgorithmNode),
		isSelected: id === state.algorithmCanvas.selectedNode,
		hasTransitionSelected,
		buildEdge: state.algorithmCanvas.buildEdge,
		selectedEdge: state.algorithmCanvas.selectedEdge,
		cursorMode: state.algorithmCanvas.cursorMode,
		positioningNode: state.algorithmCanvas.positioningNode,
		offset: state.algorithmCanvas.offset,
		scale: state.algorithmCanvas.scale,
		mouseDownOffset: state.algorithmCanvas.mouseDownOffset,
		positioningAlgorithm: state.toolbar.algorithm
	}
}

/**
 * Represents state machine's individual state
 * It can be dragged around and be selected
 *
 * @param {Props} props
 * @returns
 */
function NodeContainer(props: Props) {
	const { id, canvasRef } = props
	const dispatch = useDispatch()
	const [isDragging, setDragging] = useDrag(canvasRef)
	// Indicates mouse moving in drag mode
	const [isMoving, setMoving] = React.useState(false)

	// Binds thi state to update action
	const handleUpdate = React.useCallback(
		(size: number) => dispatch(updateNode(id, { width: size })),
		[dispatch, id]
	)
	const {
		data,
		isSelected,
		hasTransitionSelected,
		buildEdge,
		selectedEdge,
		cursorMode,
		positioningNode,
		offset,
		scale,
		mouseDownOffset,
		positioningAlgorithm
	} = useSelector(nodeSelector(id))

	// When moving around in drag mode, use local position
	const isDraggingAndMoving = isDragging && isMoving
	const position = useAlgorithmPosition(canvasRef, isDraggingAndMoving)

	// Ref to state name
	const textRef = useTextSize(data?.name ?? '', handleUpdate, false)

	// Disallow click on elements behind
	const handleClick = React.useCallback(
		(e: React.MouseEvent<SVGRectElement>) => {
			e.nativeEvent.stopImmediatePropagation()
		},
		[]
	)

	// Dragging state
	const handleMouseMove = React.useCallback(
		(e: React.MouseEvent<SVGRectElement>) => {
			e.preventDefault()
			// Allow only in select mode
			if (
				cursorMode !== 'select' ||
				!isDragging ||
				id === positioningNode
			)
				return

			setMoving(true)
			dispatch(setPositioningNode(id))
		},
		[dispatch, id, cursorMode, isDragging, positioningNode]
	)

	// Drag on hold
	const handleMouseDown = React.useCallback(
		(e: React.MouseEvent<SVGRectElement>) => {
			e.preventDefault()
			// Allow only in select mode
			if (cursorMode !== 'select') return
			e.nativeEvent.stopImmediatePropagation()
			// Signal drag if transition isn't being manipulated
			if (selectedEdge || buildEdge) return
			setDragging(true)

			// callback is called after the DOM has been rendered, thus canvasRef.current is not undefined
			const cursorPosition = cursorPositionOnCanvas(
				canvasRef.current!,
				e.clientX,
				e.clientY
			)

			dispatch(
				setMouseDownOffset(
					subtract(
						data.position,
						normalize(cursorPosition, offset, scale)
					)
				)
			)
		},
		[
			dispatch,
			setDragging,
			cursorMode,
			selectedEdge,
			buildEdge,
			canvasRef,
			data.position,
			scale,
			offset
		]
	)

	// Handle mouse release on node
	const handleMouseUp = React.useCallback(
		(e: React.MouseEvent<SVGRectElement>) => {
			// Do nothing if not in select mode

			if (cursorMode !== 'select') return
			// If transition is being built
			if (isMoving) {
				// Node is in drag mode
				// Stop dragging and set position
				setMoving(false)
				setDragging(false)
				return batch(() => {
					dispatch(setPositioningNode(''))
					dispatch(
						updateNode(id, {
							position: add(position, mouseDownOffset)
						})
					)
				})
			}
			// Select node
			dispatch(selectNode(id))
		},
		[
			dispatch,
			id,
			cursorMode,
			isMoving,
			setDragging,
			position,
			mouseDownOffset
		]
	)

	const handleEdit = React.useCallback(
		() =>
			batch(() => {
				dispatch(selectNode(id))

				switch (data.resultType) {
					case 'Automaton placeholder':
						const stateData = importData(data.value)
						debugger
						const positioningFunction =
							positioningAlgorithm === 'force'
								? positionLayer
								: positionForce

						dispatch(set(positioningFunction(stateData)))
						dispatch(setStatemakerOpen(true))
						break
					case 'std::string':
						dispatch(setStringDialogOpen(true))
						break
				}
			}),
		[dispatch, id, data.resultType, positioningAlgorithm, data.value]
	)

	return (
		<Node
			ref={textRef}
			data={{
				...data,
				position: isDraggingAndMoving
					? add(position, mouseDownOffset)
					: data.position
			}}
			isSelected={isSelected}
			hasTransitionSelected={hasTransitionSelected}
			onMouseDown={handleMouseDown}
			onMouseUp={handleMouseUp}
			onMouseMove={handleMouseMove}
			onClick={handleClick}
			onEdit={handleEdit}
		/>
	)
}

export default NodeContainer
