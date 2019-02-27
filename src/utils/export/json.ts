import Data from '../../interfaces/Data'
import Export from '../../interfaces/Export'

interface ExportData {
	initial: string[]
	final: string[]
	states: {
		[key: string]: {
			[key: string]: string
		}
	}
}

function exportData(data: Data) {
	let output: ExportData = {
		initial: data.initialStates.map(s => data.states[s].name),
		final: data.finalStates.map(s => data.states[s].name),
		states: {}
	}
	output = Object.values(data.states).reduce(
		(o, s) => ({
			...o,
			states: {
				...o.states,
				[s.name]: {}
			}
		}),
		output
	)
	output = Object.values(data.transitions).reduce((o, t) => {
		const startState = data.states[t.startState]
		const endState = data.states[t.endState]
		return {
			...o,
			states: {
				...o.states,
				[startState.name]: {
					...o.states[startState.name],
					[t.name]: endState.name
				}
			}
		}
	}, output)
	return JSON.stringify(output, null, 4)
}

export default <Export>{ exportData }
