import { ExportFn } from '../../interfaces/Transformations'

interface ExportData {
	initial: string[]
	final: string[]
	states: {
		[key: string]: {
			[key: string]: string
		}
	}
}
/**
 * Exports data in json format
 *
 * @param {*} data
 * @returns
 */
const exportData: ExportFn = data => {
	let output: ExportData = {
		initial: data.initialStates.map(s => data.states[s].text),
		final: data.finalStates.map(s => data.states[s].text),
		states: {}
	}
	// Create states
	output = Object.values(data.states).reduce(
		(o, s) => ({
			...o,
			states: {
				...o.states,
				[s.text]: {}
			}
		}),
		output
	)
	// Create transitions
	output = Object.values(data.transitions).reduce((o, t) => {
		const startState = data.states[t.startState]
		const endState = data.states[t.endState]
		return {
			...o,
			states: {
				...o.states,
				[startState.text]: {
					...o.states[startState.text],
					[t.text]: endState.text
				}
			}
		}
	}, output)
	return JSON.stringify(output, null, 4)
}

export default exportData
