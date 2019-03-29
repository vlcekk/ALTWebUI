import * as React from 'react'

import { makeStyles } from '@material-ui/styles'

import CanvasContext from '../hooks/CanvasContext'
import CursorContext from '../hooks/CursorContext'
import DataContext from '../hooks/DataContext'
import ToolbarContext from '../hooks/ToolbarContext'
import useKeyBindings from '../hooks/useKeyBindings'
import { TransitionMap } from '../interfaces/Data'
import { Actions as CanvasActions } from '../state/canvas'
import State from './State'
import Transition from './Transition'

const useStyles = makeStyles({
	root: {
		width: '100%',
		userSelect: 'none'
	}
})

const { useStateNameId, useTransitionNameId } = CanvasActions

function Canvas() {
	const { offset, scale } = React.useContext(CursorContext)
	const [canvasState, canvasDispatch] = React.useContext(CanvasContext)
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

	const ghostStateName = ghostState.name + stateNameId
	const ghostTransitionName = ghostTransition.name + transitionNameId

	if (
		Object.values(dataState.states)
			.map(s => s.name)
			.includes(ghostStateName)
	) {
		canvasDispatch(useStateNameId())
	}

	if (
		Object.values(dataState.transitions)
			.map(s => s.name)
			.includes(ghostTransitionName)
	) {
		canvasDispatch(useTransitionNameId())
	}

	const groupedTransitions = Object.values(transitions).reduce<TransitionMap>(
		(acc, curr) => {
			const same = Object.values(transitions).filter(
				t =>
					t.startState === curr.startState &&
					t.endState === curr.endState &&
					t.id !== curr.id
			)
			const inAlready =
				Object.values(acc).filter(
					t =>
						t.startState === curr.startState &&
						t.endState === curr.endState &&
						t.id !== curr.id
				).length !== 0

			return inAlready
				? acc
				: {
						...acc,
						[curr.id]: {
							...curr,
							name: [curr.name, ...same.map(t => t.name)].join(
								', '
							)
						}
				  }
		},
		{}
	)

	return (
		<svg id="canvas" className={classes.root}>
			<g
				transform={`scale(${scale}), translate(${offset.x *
					scale}, ${offset.y * scale})`}
			>
				<defs>
					<filter
						id="shadow"
						x="-20%"
						y="-20%"
						width="200%"
						height="200%"
					>
						<feDropShadow
							dx="0"
							dy="1"
							stdDeviation="1.2"
							floodColor="rgba(0,0,0,0.37)"
						/>
					</filter>
				</defs>
				{buildTransition && (
					<Transition
						data={{
							...ghostTransition,
							name: ghostTransitionName
						}}
						variant="ghost"
					/>
				)}
				{Object.values(groupedTransitions).map(t => (
					<Transition key={t.id} data={t} />
				))}
				{buildState && (
					<State
						data={{
							...ghostState,
							name: ghostStateName
						}}
						variant="ghost"
						type={toolbarState.buildStateType}
					/>
				)}
				{Object.values(states).map(s => (
					<State key={s.id} data={s} />
				))}
			</g>
		</svg>
	)
}

export default Canvas
