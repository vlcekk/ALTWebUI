import * as React from 'react'
import { batch, useDispatch, useSelector } from 'react-redux'

import useDrag from '../../hooks/useDrag'
import useAlgorithmPosition from '../../hooks/useAlgorithmPosition'
import useTextSize from '../../hooks/useTextSize'
import IState from '../../interfaces/State'

import { Actions, ReduxState } from '../../reducers'
import Node from './Node'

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
	// Binds thi state to update action
	const handleUpdate = React.useCallback(
		(size: number) => { console.log(size); dispatch(updateNode(id, { width: size }))},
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
		(e: React.MouseEvent<SVGCircleElement>) => {
			e.nativeEvent.stopImmediatePropagation()
		},
		[]
	)

	// Dragging state
	const handleMouseMove = React.useCallback(
		(e: React.MouseEvent<SVGCircleElement>) => {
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
		(e: React.MouseEvent<SVGCircleElement>) => {
			e.preventDefault()
			// Allow only in select mode
			if (cursorMode !== 'select') return
			e.nativeEvent.stopImmediatePropagation()
			// Signal drag if transition isn't being manipulated
			if (selectedEdge || buildTransition) return
			setDragging(true)
		},
		[setDragging, cursorMode, selectedEdge, buildTransition]
	)

	// Handle mouse release on state
	const handleMouseUp = React.useCallback(
		(e: React.MouseEvent<SVGCircleElement>) => {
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
					dispatch(updateNode(id, { position }))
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
			position
		]
	)

	return (
		<Node
			ref={textRef}
			data={{ ...data, position: isDragging ? position : data.position }}
			isSelected={isSelected}
			hasTransitionSelected={hasTransitionSelected}
			buildTransition={buildTransition}
			showOverlay={
				cursorMode === 'select' &&
				(!buildTransition || ghostTransition.startNodeId === id) &&
				!isMoving
			}
			onMouseDown={handleMouseDown}
			onMouseUp={handleMouseUp}
			onMouseMove={handleMouseMove}
			onClick={handleClick}
		/>
	)
}

export default NodeContainer
