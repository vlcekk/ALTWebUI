import * as React from 'react'

import { makeStyles } from '@material-ui/styles'

import useCanvas from '../hooks/useCanvas'
import useCursor from '../hooks/useCursor'
import State from './State'
import Transition from './Transition'

const useStyles = makeStyles({
	root: {
		width: '100%',
		userSelect: 'none'
	}
})

function Canvas() {
	const [state] = useCanvas()
	const classes = useStyles({})
	const cursorPosition = useCursor(state.buildState)

	return (
		<svg id="canvas" className={classes.root}>
			{/* <g transform={canvasContext.scale}> */}
			{state.buildTransition && state.buildTransitionStates.length === 2 && (
				<Transition
					data={{
						id: '1',
						name: state.input || 'Transition',
						startState: state.buildTransitionStates[0],
						endState: state.buildTransitionStates[1]
					}}
					variant="disabled"
				/>
			)}
			{Object.values(state.transitions).map(t => (
				<Transition key={t.id} data={t} />
			))}
			{state.buildState && (
				<State
					key="state"
					data={{
						id: '1',
						name: state.input || 'State' + state.nameCount,
						position: {
							x: cursorPosition.x - 50,
							y: cursorPosition.y - 50
						},
						size: { width: 100, height: 100 }
					}}
					variant="disabled"
				/>
			)}
			{Object.values(state.states).map(s => (
				<State key={s.id} data={s} />
			))}
			{/* </g> */}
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
