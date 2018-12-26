import { saveAs } from 'file-saver'

import Data from '../interfaces/Data'

interface ExportData {
	initial: string
	states: {
		[key: string]: {
			[key: string]: string
		}
	}
}

export function exportData(data: Data) {
	let output: ExportData = {
		initial: data.initialState,
		states: {}
	}
	output = Object.values(data.states).reduce(
		(o, s) => ({
			...o,
			states: {
				...o.states,
				[s.id]: {}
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
				[startState.id]: {
					...o.states[startState.id],
					[t.id]: endState.id
				}
			}
		}
	}, output)
	return JSON.stringify(output, null, 4)
}

export function downloadData(data: Data) {
	const exportString = exportData(data)
	const exportBlob = new Blob([exportString], {
		type: 'text/json;charset=utf-8'
	})
	saveAs(exportBlob, 'output.json')
}
