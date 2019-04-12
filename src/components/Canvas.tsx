import * as React from 'react'
import { useDispatch, useMappedState } from 'redux-react-hook'

import { makeStyles } from '@material-ui/styles'

import useCanvas from '../hooks/useCanvas'
import useKeyBindings from '../hooks/useKeyBindings'
import { Actions, State as ReduxState } from '../reducers'
import GhostState from './Elements/GhostStateContainer'
import State from './Elements/StateContainer'
import GhostTransition from './Elements/GhostTransitionContainer'
import Transition from './Elements/TransitionContainer'

const useStyles = makeStyles({
	root: {
		width: '100%',
		userSelect: 'none'
	}
})

function Canvas() {
	const dispatch = useDispatch()
	const classes = useStyles()
	const mapState = React.useCallback(
		(state: ReduxState) => ({
			offset: state.canvas.offset,
			scale: state.canvas.scale,
			ghostState: state.canvas.ghostState,
			ghostTransition: state.canvas.ghostTransition,
			stateNameId: state.canvas.stateNameId,
			transitionNameId: state.canvas.transitionNameId,
			states: state.data.present.states,
			transitions: state.data.present.transitions,
			buildState: state.toolbar.buildState,
			buildTransition: state.toolbar.buildTransition,
			selectedState: !!state.canvas.selectedState,
			selectedTransition: !!state.canvas.selectedTransition
		}),
		[]
	)
	const {
		offset,
		scale,
		ghostState,
		ghostTransition,
		stateNameId,
		transitionNameId,
		states,
		transitions
	} = useMappedState(mapState)
	useCanvas()
	useKeyBindings()

	const ghostStateName = ghostState.name + stateNameId
	const ghostTransitionName = ghostTransition.name + transitionNameId

	if (
		Object.values(states)
			.map(s => s.name)
			.includes(ghostStateName)
	) {
		dispatch(Actions.useStateNameId())
	}

	if (
		Object.values(transitions)
			.map(s => s.name)
			.includes(ghostTransitionName)
	) {
		dispatch(Actions.useTransitionNameId())
	}

	const translate = `translate(${offset.x}, ${offset.y})`
	const transform = `scale(${scale}), ${translate}`
	return (
		<svg id="canvas" className={classes.root}>
			<g transform={transform}>
				<GhostTransition />
				{Object.values(transitions).map(t => (
					<Transition key={t.id} id={t.id} />
				))}
				<GhostState />
				{Object.keys(states).map(id => (
					<State key={id} id={id} />
				))}
			</g>
		</svg>
	)
}

export default Canvas
