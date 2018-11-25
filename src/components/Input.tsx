import * as React from 'react'
import * as uuid from 'uuid'

import useCanvas from '../hooks/useCanvas'

function Input() {
	const [state, dispatch] = useCanvas()

	if (!state.buildState && !state.buildTransition && !state.selectedState) {
		return null
	}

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

	function handleButtonDown(e: React.MouseEvent<HTMLButtonElement>) {
		e.stopPropagation()
	}

	function handleButtonClick(e: React.MouseEvent<HTMLButtonElement>) {
		e.stopPropagation()

		const id = uuid.v4()
		dispatch({
			type: 'addTransition',
			transition: {
				id,
				name: state.input || 'Transition',
				startState: state.buildTransitionStates[0],
				endState: state.buildTransitionStates[1]
			}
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
				value={state.input}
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
