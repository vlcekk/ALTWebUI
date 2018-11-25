import * as React from 'react'

import useCanvas from '../hooks/useCanvas'

function Input() {
	const [state, dispatch] = useCanvas()
	let value = state.input
	if (state.selectedState) {
		value = state.states[state.selectedState].name
	} else if (state.selectedTransition) {
		value = state.transitions[state.selectedTransition].name
	}

	if (
		!state.buildState &&
		!state.buildTransition &&
		!state.selectedState &&
		!state.selectedTransition
	) {
		return null
	}

	function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
		e.stopPropagation()
		dispatch({ type: 'setInput', value: e.currentTarget.value })
	}

	function handleClick(e: React.MouseEvent<HTMLInputElement>) {
		e.stopPropagation()
	}

	function handleButtonDown(e: React.MouseEvent<HTMLButtonElement>) {
		e.stopPropagation()
	}

	function handleButtonClick(e: React.MouseEvent<HTMLButtonElement>) {
		e.stopPropagation()

		dispatch({
			type: 'buildTransition'
		})
	}

	let placeholder = 'State name...'
	if (state.buildTransition) {
		placeholder = 'Transition name...'
	}

	return (
		<div className="Input">
			<input
				type="text"
				onChange={handleChange}
				value={value}
				onMouseDown={handleClick}
				placeholder={placeholder}
			/>
			{state.buildTransition && (
				<button
					onClick={handleButtonClick}
					onMouseDown={handleButtonDown}
				>
					Confirm
				</button>
			)}
		</div>
	)
}

export default Input
