import uuid from 'uuid'

import StateData, { StateMap, TransitionMap } from '../../interfaces/StateData'
import { ImportFn } from '../../interfaces/Transformations'

interface ExportData {
	id: string
	initial: string
	states: {
		[key: string]: {
			on: { [key: string]: string }
		}
	}
}

/**
 * Convert json-xstate data string to data object
 *
 * @param {string} dataString
 * @returns
 */
const importData: ImportFn = dataString => {
	const importData = JSON.parse(dataString) as ExportData
	const data: StateData = {
		initialStates: [],
		finalStates: [],
		// Create states with default params
		states: Object.keys(importData.states).reduce(
			(acc, curr) => {
				const id = uuid.v4()
				return {
					...acc,
					[id]: {
						id,
						text: curr,
						position: { x: 0, y: 0 },
						size: 0
					}
				}
			},
			{} as StateMap
		),
		transitions: {}
	}

	// Find initial state
	const state = Object.values(data.states).find(
		s => s.text === importData.initial
	)
	data.initialStates = state ? [state.id] : []

	// Creates transitions
	data.transitions = Object.keys(importData.states).reduce(
		(acc, curr) => ({
			...acc,
			...Object.keys(importData.states[curr].on).reduce(
				(a, c) => {
					const id = uuid.v4()
					const startState = Object.values(data.states).find(
						s => s.text === curr
					)
					const endState = Object.values(data.states).find(
						s => s.text === importData.states[curr].on[c]
					)

					if (!startState || !endState) {
						return a
					}

					return {
						...a,
						[id]: {
							id,
							text: c,
							startState: startState.id,
							endState: endState.id
						}
					}
				},
				{} as TransitionMap
			)
		}),
		{} as TransitionMap
	)

	return data
}

export default importData
