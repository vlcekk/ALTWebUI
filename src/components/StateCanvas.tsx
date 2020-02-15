import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import useKeyBindings from '../hooks/useKeyBindings'
import Canvas from './Canvas'
import StateContainer from './Elements/StateContainer'
import TransitionContainer from './Elements/TransitionContainer'
import GhostStateContainer from './Elements/GhostStateContainer'
import GhostTransitionContainer from './Elements/GhostTransitionContainer'
import useCanvas from '../hooks/useCanvas'
import { State, Actions } from '../reducers'

const { incrementStateNameId, incrementTransitionNameId } = Actions

const StateCanvas = () => {
	const dispatch = useDispatch()

	const {
		states,
		transitions,
		ghostState,
		ghostTransition,
		stateNameId,
		transitionNameId
	} = useSelector((state: State) => ({
		states: state.stateData.present.states,
		transitions: state.stateData.present.transitions,
		ghostState: state.stateData.present.ghostState,
		ghostTransition: state.stateData.present.ghostTransition,
		stateNameId: state.stateData.present.stateNameId,
		transitionNameId: state.stateData.present.transitionNameId
	}))

	useKeyBindings()
	useCanvas((state: State) => ({
		offset: state.stateCanvas.offset,
		cursorMode: state.stateCanvas.cursorMode
	}))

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
		<Canvas
			Node={StateContainer}
			Edge={TransitionContainer}
			GhostNode={GhostStateContainer}
			GhostEdge={GhostTransitionContainer}
		/>
	)
}

export default StateCanvas
