import React, { useCallback } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import useKeyBindings from '../hooks/useKeyBindings'
import Canvas from './Canvas'
import State from './Elements/StateContainer'
import Transition from './Elements/TransitionContainer'
import GhostState from './Elements/GhostStateContainer'
import GhostTransition from './Elements/GhostTransitionContainer'
import useCanvas from '../hooks/useCanvas'
import { State as ReduxState, Actions } from '../reducers'
import { stateCanvasActions } from '../reducers/stateCanvas'
import Position from '../interfaces/Position'

const { incrementStateNameId, incrementTransitionNameId } = Actions
const { setOffset, zoom } = stateCanvasActions

const StateCanvas = () => {
	const dispatch = useDispatch()

	const {
		states,
		transitions,
		ghostState,
		ghostTransition,
		stateNameId,
		transitionNameId,
		showGrid,
		scale,
		offset
	} = useSelector((state: ReduxState) => ({
		states: state.stateData.present.states,
		transitions: state.stateData.present.transitions,
		ghostState: state.stateData.present.ghostState,
		ghostTransition: state.stateData.present.ghostTransition,
		stateNameId: state.stateData.present.stateNameId,
		transitionNameId: state.stateData.present.transitionNameId,
		showGrid: state.toolbar.grid,
		scale: state.stateCanvas.scale,
		offset: state.stateCanvas.offset
	}))

	useKeyBindings()

	const dispatchOffset = useCallback(
		(offset: Position) => dispatch(setOffset(offset)),
		[dispatch]
	)

	const dispatchZoom = useCallback(
		(factor: number, to?: Position) => dispatch(zoom(factor, to)),
		[dispatch]
	)

	useCanvas(
		(state: ReduxState) => ({
			offset: state.stateCanvas.offset,
			cursorMode: state.stateCanvas.cursorMode
		}),
		dispatchOffset,
		dispatchZoom
	)

	// Use numbers to differentiate auto-generated names
	const ghostStateName = ghostState.text + stateNameId
	const ghostTransitionName = ghostTransition.text + transitionNameId

	// Check if name is already used, otherwise increase number
	// Used mainly when importing data
	if (
		Object.values(states)
			.map(s => s.text)
			.includes(ghostStateName)
	) {
		dispatch(incrementStateNameId())
	}

	if (
		Object.values(transitions)
			.map(s => s.text)
			.includes(ghostTransitionName)
	) {
		dispatch(incrementTransitionNameId())
	}

	return (
		<Canvas showGrid={showGrid} scale={scale} offset={offset}>
			<GhostTransition />
			{Object.keys(transitions).map(id => (
				<Transition key={id} id={id} />
			))}
			<GhostState />
			{Object.keys(states).map(id => (
				<State key={id} id={id} />
			))}
		</Canvas>
	)
}

export default StateCanvas
