import * as React from 'react'

import ElementButton from './ElementButton'
import Input from './Input'

import useCanvas from '../hooks/useCanvas'

function Toolbar() {
	const [state, dispatch] = useCanvas()

	function handleMouseDown(e: React.MouseEvent<HTMLDivElement>) {
		dispatch({ type: 'setBuildState', value: false })
		dispatch({ type: 'setBuildTransition', value: false })
	}

	function handleToggleState() {
		dispatch({ type: 'toggleBuildState' })
	}

	function handleToggleTrainsition() {
		dispatch({ type: 'toggleBuildTransition' })
	}

	return (
		<div className="Toolbar" onMouseDown={handleMouseDown}>
			{(state.buildState || state.selectedState) && <Input />}
			<ElementButton
				label="State"
				selected={state.buildState}
				onClick={handleToggleState}
			/>
			<ElementButton
				label="Transition"
				selected={state.buildTransition}
				onClick={handleToggleTrainsition}
			/>
			<div className="Divider" />
			<button className="Button">Import</button>
			<button className="Button">Export</button>
			<div className="Divider" />
			<button className="Button">Show hint</button>
		</div>
	)
}

export default Toolbar
