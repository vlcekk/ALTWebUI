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

		const el1 = document.getElementById(
			state.buildTransitionStates[0]
		) as SVGRectElement | null

		const el2 = document.getElementById(
			state.buildTransitionStates[1]
		) as SVGRectElement | null

		const id = uuid.v4()
		dispatch({
			type: 'addTransition',
			transition: {
				id,
				name: state.input || 'Transition',
				startPosition: {
					x: el1!.x.baseVal.value,
					y: el1!.y.baseVal.value
				},
				endPosition: {
					x: el2!.x.baseVal.value,
					y: el2!.y.baseVal.value
				}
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
