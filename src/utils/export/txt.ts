import Data from '../../interfaces/Data'
import Export from '../../interfaces/Export'

interface ExportState {
	initial: boolean
	final: boolean
	trainsitions: string[]
}

interface ExportStateMap {
	[key: string]: ExportState
}

interface ExportData {
	type: string
	transitionNames: string[]
	states: ExportStateMap
}

function exportData(data: Data) {
	let output: ExportData = {
		type: 'FA',
		transitionNames: Object.values(data.transitions).map(t => t.name),
		states: Object.values(data.states).reduce(
			(acc, curr) => ({
				...acc,
				[curr.name]: {
					initial: false,
					final: false,
					trainsitions: []
				}
			}),
			{} as ExportStateMap
		)
	}

	for (const s of data.initialStates) {
		if (!output.states[s]) continue
		output.states[s].initial = true
	}

	for (const s of data.finalStates) {
		if (!output.states[s]) continue
		output.states[s].final = true
	}

	for (const t of Object.values(data.transitions)) {
		if (!output.states[t.startState]) continue
		output.states[t.startState].trainsitions = [
			...output.states[t.startState].trainsitions,
			t.endState
		]
	}

	let outputArr: string[][] = [[output.type, ...output.transitionNames]]
	outputArr = [
		...outputArr,
		...Object.keys(output.states).map(key => {
			const state = output.states[key]
			let name = key
			if (state.final) name = '<' + name
			if (state.initial) name = '>' + name

			return [
				name,
				...output.transitionNames.map(t =>
					state.trainsitions.includes(t) ? t : '-'
				)
			]
		})
	]

	return outputArr.map(arr => arr.join('\t')).join('\n')
}

export default <Export>{ exportData }
