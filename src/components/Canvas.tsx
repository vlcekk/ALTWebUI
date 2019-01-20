import * as React from 'react'

import { makeStyles } from '@material-ui/styles'

import CanvasContext from '../hooks/CanvasContext'
import CursorContext from '../hooks/CursorContext'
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
	const cursor = React.useContext(CursorContext)
	const [dataState] = React.useContext(DataContext)
	const [toolbarState] = React.useContext(ToolbarContext)
	const classes = useStyles({})
	useKeyBindings()

	const {
		buildTransitionStates,
		ghostState,
		ghostTransition,
		stateNameId
	} = canvasState
	const { states, transitions } = dataState
	const { buildState, buildTransition } = toolbarState

	return (
		<svg id="canvas" className={classes.root}>
			{buildTransition && buildTransitionStates.length === 2 && (
				<Transition data={ghostTransition} variant="disabled" />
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
				/>
			)}
			{Object.values(states).map(s => (
				<State key={s.id} data={s} />
			))}
			<marker
				id="arrowHead"
				orient="auto"
				markerWidth="3"
				markerHeight="6"
				refX="3"
				refY="3"
			>
				<path d="M0,0 V6 L3,3 Z" fill="#E0E0E0" />
			</marker>
		</svg>
	)
}

export default Canvas
