import * as React from 'react'

import useCanvas from '../hooks/useCanvas'

function Input() {
	const [state, dispatch] = useCanvas()

	function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
		dispatch({ type: 'setInput', value: e.currentTarget.value })

		if (state.selectedState) {
			const el = document.getElementById(state.selectedState + 'text')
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
				value={state.input}
				onMouseDown={handleClick}
				placeholder="State name..."
			/>
		</div>
	)
}

export default Input
