import * as React from 'react'
import { useContext } from 'react'

import { CanvasContext } from '../state/CanvasContext'

function Input() {
	const context = useContext(CanvasContext)!

	function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
		context.setText(e.currentTarget.value)

		if (context.selectedStates) {
			const el = document.getElementById(context.selectedStates + 'text')
			el!.innerHTML = e.currentTarget.value
		}
	}

	function handleClick(e: React.MouseEvent<HTMLInputElement>) {
		e.stopPropagation()
	}

	return (
		<div className="Input">
			<input
				type="text"
				onChange={handleChange}
				value={context.text}
				onMouseDown={handleClick}
				placeholder="State name..."
			/>
		</div>
	)
}

export default Input
