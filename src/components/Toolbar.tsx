import * as React from 'react'
import { useContext } from 'react'

import ElementButton from './ElementButton'
import Input from './Input'

import { CanvasContext } from '../state/CanvasContext'
import { ToolbarContext } from '../state/ToolbarContext'

function Toolbar() {
	const context = useContext(ToolbarContext)!
	const canvasContext = useContext(CanvasContext)!

	function handleMouseDown(e: React.MouseEvent<HTMLDivElement>) {
		context.handleStateSelectedToggle(false)
		context.handleTransitionSelectedToggle(false)
	}

	return (
		<div className="Toolbar" onMouseDown={handleMouseDown}>
			{(context.stateSelected || canvasContext.selectedStates) && (
				<Input />
			)}
			<ElementButton
				label="State"
				selected={context.stateSelected}
				onClick={context.handleStateSelectedToggle}
			/>
			<ElementButton
				label="Transition"
				selected={context.transitionSelected}
				onClick={context.handleTransitionSelectedToggle}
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
