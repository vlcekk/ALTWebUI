import * as React from 'react'

import { makeStyles } from '@material-ui/styles'

import useCanvas from '../hooks/useCanvas'
import useCursor from '../hooks/useCursor'
import State from './State'
import Transition from './Transition'

const useStyles = makeStyles({
	root: {
		width: '100%'
	}
})

function Canvas() {
	const [state, dispatch] = useCanvas()
	const classes = useStyles({})
	const cursorPosition = useCursor(state.buildState)

	function handleMouseDown(e: React.MouseEvent<SVGSVGElement>) {
		e.stopPropagation()
	}

	function handleClick(e: React.MouseEvent<SVGSVGElement>) {
		if (state.buildState) {
			dispatch({
				type: 'buildState',
				position: cursorPosition
			})
			dispatch({ type: 'setInput', value: '' })
		}
	}

	function handleContextMenu(e: React.MouseEvent<SVGSVGElement>) {
		e.preventDefault()
		if (state.buildState) {
			dispatch({ type: 'setBuildState', value: false })
		} else if (state.buildTransition) {
			dispatch({ type: 'setBuildTransition', value: false })
		}
	}

	function handleWheel(e: React.WheelEvent<SVGSVGElement>) {
		// canvasContext.handleSetScale(e.deltaY / 1000)
	}

	return (
		<svg
			className={classes.root}
			onMouseDown={handleMouseDown}
			onClick={handleClick}
			onContextMenu={handleContextMenu}
			onWheel={handleWheel}
		>
			{/* <g transform={canvasContext.scale}> */}
			{state.buildTransition && state.buildTransitionStates.length === 2 && (
				<Transition
					data={{
						id: 'transition',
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
						id: 'state',
						name: state.input || 'State',
						position: cursorPosition,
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
