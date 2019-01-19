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

	const { buildTransitionStates } = canvasState
	const { states, transitions } = dataState
	const { buildState, buildTransition, input } = toolbarState

	return (
		<svg id="canvas" className={classes.root}>
			{buildTransition && buildTransitionStates.length === 2 && (
				<Transition
					data={{
						id: '1',
						name: input || 'Transition',
						startState: buildTransitionStates[0],
						endState: buildTransitionStates[1]
					}}
					variant="disabled"
				/>
			)}
			{Object.values(transitions).map(t => (
				<Transition key={t.id} data={t} />
			))}
			{buildState && (
				<State
					key="state"
					data={{
						id: '1',
						name: input || 'State',
						position: {
							x: cursor.x - 50,
							y: cursor.y - 50
						},
						size: { width: 100, height: 100 }
					}}
					variant="disabled"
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
