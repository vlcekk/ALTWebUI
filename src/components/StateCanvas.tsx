import React, { useRef } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import useKeyBindings from '../hooks/useKeyBindings'
import Canvas from './Canvas'
import State from './Elements/Automaton/StateContainer'
import Transition from './Elements/Automaton/TransitionContainer'
import GhostState from './Elements/Automaton/GhostStateContainer'
import GhostTransition from './Elements/Automaton/GhostTransitionContainer'
import useStateCanvas from '../hooks/useStateCanvas'
import { ReduxState, Actions } from '../reducers'


const { incrementStateNameId, incrementTransitionNameId } = Actions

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

	const canvasRef = useRef<SVGSVGElement>(null)

	useKeyBindings()

	useStateCanvas(canvasRef)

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
		<Canvas ref={canvasRef} showGrid={showGrid} scale={scale} offset={offset}>
			<GhostTransition canvasRef={canvasRef} />
			{Object.keys(transitions).map(id => (
				<Transition key={id} id={id} canvasRef={canvasRef} />
			))}
			<GhostState canvasRef={canvasRef} />
			{Object.keys(states).map(id => (
				<State key={id} id={id} canvasRef={canvasRef} />
			))}
		</Canvas>
	)
}

export default StateCanvas
