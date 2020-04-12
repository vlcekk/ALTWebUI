import * as React from 'react'
import { batch, useDispatch, useSelector } from 'react-redux'

import useDrag from '../../../hooks/useDrag'
import useAlgorithmPosition from '../../../hooks/useAlgorithmPosition'
import useTextSize from '../../../hooks/useTextSize'

import { Actions, ReduxState } from '../../../reducers'
import Node from './Node'
import { add, subtract, normalize } from '../../../interfaces/Position'
import { cursorPositionOnCanvas } from '../../../utils/positioning'
import AlgorithmNode, {
	isOutputNode,
	isInputNode,
} from '../../../interfaces/AlgorithmNode'
import StateData from '../../../interfaces/StateData'
import importData from '../../../utils/import/txt-fit'

const emptyAutomaton: StateData = {
	states: {},
	transitions: {},
	initialStates: [],
	finalStates: [],
}

const {
	updateNode,
	setPositioningNode,
	selectNode,
	setMouseDownOffset,
	setStringDialogOpen,
	setStatemakerOpen,
	set,
	setDotDialogOpen,
	setDotDialogContent,
	position: positionAutomaton,
	openStringDialog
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
			templateParams: [],
			position: { x: 0, y: 0 },
			resultType: '',
			nodeType: 'algorithm',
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
		automaton: state.algorithmData.present.automatons.get(
			id,
			emptyAutomaton
		),
		outputValue: state.algorithmData.present.outputValues.get(id),
		inputStringValue: state.algorithmData.present.stringValues.get(id, ''),
	}
}

/**
 * Represents state machine's individual state
 * It can be dragged around and be selected
 *
 * @param {Props} props
 * @returns
 */
const NodeContainer = (props: Props) => {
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
		automaton,
		outputValue,
		inputStringValue,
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
			// Allow only in select mode or only if the node is not already being moved
			if (cursorMode !== 'select' || isDraggingAndMoving) return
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
			offset,
			isDraggingAndMoving,
		]
	)

	// Handle mouse release on node
	const handleMouseUp = React.useCallback(
		(e: React.MouseEvent<SVGRectElement>) => {
			e.preventDefault()
			// Do nothing if not in select mode
			if (cursorMode !== 'select') return

			setDragging(false)
			// If transition is being built
			if (isMoving) {
				// Node is in drag mode
				// Stop dragging and set position
				setMoving(false)
				batch(() => {
					dispatch(setPositioningNode(''))
					dispatch(
						updateNode(id, {
							position: add(position, mouseDownOffset),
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
			mouseDownOffset,
		]
	)

	const handleEdit = React.useCallback(
		() =>
			batch(() => {
				dispatch(selectNode(id))

				switch (data.nodeType) {
					case 'inputAutomaton':
						dispatch(set(automaton))
						dispatch(setStatemakerOpen(true, true))
						break
					case 'inputString':
						dispatch(openStringDialog(inputStringValue, true))
						break
				}
			}),
		[dispatch, id, data.nodeType, automaton, inputStringValue]
	)

	const handleView = React.useCallback(() => {
		if (!outputValue) return

		switch (data.nodeType) {
			case 'outputAutomaton': {
				batch(() => {
					dispatch(set(importData(outputValue)))
					dispatch(positionAutomaton())
					dispatch(setStatemakerOpen(true, false))
				})
				break
			}
			case 'outputDot':
				batch(() => {
					dispatch(setDotDialogContent(outputValue))
					dispatch(setDotDialogOpen(true))
				})
			case 'output':
				if (outputValue != undefined) dispatch(openStringDialog(outputValue, false))
				break
		}
	}, [dispatch, data.nodeType, outputValue])

	return (
		<Node
			ref={textRef}
			data={{
				...data,
				position: isDraggingAndMoving
					? add(position, mouseDownOffset)
					: data.position,
			}}
			isSelected={isSelected}
			hasTransitionSelected={hasTransitionSelected}
			showEditButton={isInputNode(data.nodeType)}
			hasValue={!!outputValue}
			hasOutput={!isOutputNode(data.nodeType)}
			onMouseDown={handleMouseDown}
			onMouseUp={handleMouseUp}
			onMouseMove={handleMouseMove}
			onClick={handleClick}
			onEdit={handleEdit}
			onView={handleView}
		/>
	)
}

export default NodeContainer
