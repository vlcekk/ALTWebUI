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
	const outputArr: string[][] = [
		Object.values(data.states).map(s => s.name),
		data.initialStates.map(s => {
			const state = data.states[s]
			if (!state) return ''

			return state.name
		}),
		data.finalStates.map(s => {
			const state = data.states[s]
			if (!state) return ''

			return state.name
		}),
		...Object.values(data.transitions).map(t => {
			const startState = data.states[t.startState]
			const endState = data.states[t.endState]
			if (!startState || !endState) return []

			return [startState.name, t.name, endState.name]
		})
	]

	return outputArr.map(arr => arr.join('\t')).join('\n')
}

export default <Export>{ exportData }
