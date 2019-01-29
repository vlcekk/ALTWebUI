import * as React from 'react'

import { makeStyles } from '@material-ui/styles'

import CanvasContext from '../hooks/CanvasContext'
import DataContext from '../hooks/DataContext'
import ToolbarContext from '../hooks/ToolbarContext'
import useKeyBindings from '../hooks/useKeyBindings'
import State from './State'
import Transition from './Transition'

const useStyles = makeStyles({
	root: {
		width: '100%',
		userSelect: 'none'
	}
})

function Canvas() {
	const [canvasState] = React.useContext(CanvasContext)
	const [dataState] = React.useContext(DataContext)
	const [toolbarState] = React.useContext(ToolbarContext)
	const classes = useStyles({})
	useKeyBindings()

	const {
		ghostState,
		ghostTransition,
		stateNameId,
		transitionNameId
	} = canvasState
	const { states, transitions } = dataState
	const { buildState, buildTransition } = toolbarState

	return (
		<svg id="canvas" className={classes.root}>
			{buildTransition && (
				<Transition
					data={{
						...ghostTransition,
						name: ghostTransition.name + transitionNameId
					}}
					variant="ghost"
				/>
			)}
			{Object.values(transitions).map(t => (
				<Transition key={t.id} data={t} />
			))}
			{buildState && (
				<State
					data={{
						...ghostState,
						name: ghostState.name + stateNameId
					}}
					variant="ghost"
					type={toolbarState.buildStateType}
				/>
			)}
			{Object.values(states).map(s => (
				<State key={s.id} data={s} />
			))}
		</svg>
	)
}

export default Canvas
