import * as React from 'react'
import { batch, useDispatch, useSelector } from 'react-redux'

import useDrag from '../../../hooks/useDrag'
import useAlgorithmPosition from '../../../hooks/useAlgorithmPosition'
import useTextSize from '../../../hooks/useTextSize'

import { Actions, ReduxState } from '../../../reducers'
import Node from './Node'
import Position, { add, subtract } from '../../../interfaces/Position'
import { cursorPositionOnCanvas } from '../../../utils/positioning'

const {
	updateNode,
	setPositioningNode,
	addTransition,
	updateGhostTransition,
	setBuildTransition,
	selectNode,
	addEdge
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
const stateSelector = (id: string) => (state: ReduxState) => {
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
			resultType: ''
		}),
		isSelected: id === state.algorithmCanvas.selectedNode,
		hasTransitionSelected,
		buildTransition: state.toolbar.buildTransition,
		selectedEdge: state.algorithmCanvas.selectedEdge,
		ghostTransition: state.algorithmData.present.ghostEdge,
		cursorMode: state.algorithmCanvas.cursorMode,
		positioningNode: state.algorithmCanvas.positioningNode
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
	const [isDragging, setDragging] = useDrag()
	// Indicates mouse moving in drag mode
	const [isMoving, setMoving] = React.useState(false)

	// offset from the center of the rectangle that is set on mousedown
	const [mouseDownOffset, setMouseDownOffset] = React.useState<Position>({
		x: 0,
		y: 0
	})

	// Binds thi state to update action
	const handleUpdate = React.useCallback(
		(size: number) => dispatch(updateNode(id, { width: size })),
		[dispatch, id]
	)
	const {
		data,
		isSelected,
		hasTransitionSelected,
		buildTransition,
		selectedEdge,
		ghostTransition,
		cursorMode,
		positioningNode
	} = useSelector(stateSelector(id))

	// When moving around in drag mode, use local position
	const useLocalMove = isDragging && isMoving
	const position = useAlgorithmPosition(canvasRef, useLocalMove)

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
			if (cursorMode !== 'select') return
			if (isDragging && id !== positioningNode) {
				// Signal state is moving
				setMoving(true)
				dispatch(setPositioningNode(id))
			}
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
			if (selectedEdge || buildTransition) return
			setDragging(true)

			// callback is called after the DOM has been rendered, thus canvasRef.current is not undefined
			const cursorPosition = cursorPositionOnCanvas(
				canvasRef.current!,
				e.clientX,
				e.clientY
			)
			setMouseDownOffset(subtract(data.position, cursorPosition))
		},
		[
			setDragging,
			cursorMode,
			selectedEdge,
			buildTransition,
			setMouseDownOffset,
			canvasRef,
			data.position.x,
			data.position.y
		]
	)

	// Handle mouse release on state
	const handleMouseUp = React.useCallback(
		(e: React.MouseEvent<SVGRectElement>) => {
			// Do nothing if not in select mode
			if (cursorMode !== 'select') return
			// If transition is being built
			if (buildTransition) {
				// There's alrady start state
				if (ghostTransition.startNodeId) {
					// Creaate transition
					batch(() => {
						dispatch(
							addEdge({
								...ghostTransition,
								endNodeId: id
							})
						)

						dispatch(updateGhostTransition({ startState: '' }))
						dispatch(setBuildTransition(false))
					})
				} else {
					// No start stat ein ghost transition
					dispatch(updateGhostTransition({ startState: id }))
				}
			} else if (isMoving) {
				// State is in drag mode
				// Stop dragging and set position
				setDragging(false)
				setMoving(false)
				batch(() => {
					dispatch(setPositioningNode(''))
					dispatch(
						updateNode(id, {
							position: add(position, mouseDownOffset)
						})
					)
				})
			} else {
				// Select state
				batch(() => {
					dispatch(selectNode(id))
				})
			}
		},
		[
			dispatch,
			id,
			data?.name,
			cursorMode,
			isMoving,
			setDragging,
			buildTransition,
			ghostTransition,
			position,
			mouseDownOffset
		]
	)

	return (
		<Node
			ref={textRef}
			data={{
				...data,
				position: isDragging
					? add(position, mouseDownOffset)
					: data.position
			}}
			isSelected={isSelected}
			hasTransitionSelected={hasTransitionSelected}
			buildTransition={buildTransition}
			onMouseDown={handleMouseDown}
			onMouseUp={handleMouseUp}
			onMouseMove={handleMouseMove}
			onClick={handleClick}
		/>
	)
}

export default NodeContainer
