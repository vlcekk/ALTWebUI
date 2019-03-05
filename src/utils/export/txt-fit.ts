import Data from '../../interfaces/Data'
import Export from '../../interfaces/Export'

interface ExportState {
	initial: boolean
	final: boolean
	transitions: {
		[key: string]: string
	}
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
		transitionNames: Object.values(data.transitions).reduce(
			(acc, curr) =>
				acc.includes(curr.name) ? acc : [...acc, curr.name],
			[] as string[]
		),
		states: Object.values(data.states).reduce(
			(acc, curr) => ({
				...acc,
				[curr.name]: {
					initial: false,
					final: false,
					transitions: {}
				}
			}),
			{} as ExportStateMap
		)
	}

	for (const s of data.initialStates) {
		const state = data.states[s]
		if (!state) continue

		const name = state.name
		if (!output.states[name]) continue

		output.states[name].initial = true
	}

	for (const s of data.finalStates) {
		const state = data.states[s]
		if (!state) continue

		const name = state.name
		if (!output.states[name]) continue

		output.states[name].final = true
	}

	for (const t of Object.values(data.transitions)) {
		const startState = data.states[t.startState]
		const endState = data.states[t.endState]
		if (!startState || !endState) continue

		const name = startState.name
		if (!output.states[name]) continue

		const transitions = output.states[name].transitions
		output.states[name].transitions = {
			...transitions,
			[t.name]: transitions[t.name]
				? transitions[t.name] + '|' + endState.name
				: endState.name
		}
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
					state.transitions[t] ? state.transitions[t] : '-'
				)
			]
		})
	]

	return outputArr.map(arr => arr.join('\t')).join('\n')
}

export default <Export>{ exportData }
