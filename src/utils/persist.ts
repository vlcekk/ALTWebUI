import { State } from '../reducers/data'

const STORAGE_KEY = 'statemaker'
const VERSION = '0.2'

export function deleteState() {
	localStorage.removeItem(STORAGE_KEY)
}

export function saveState(state: State) {
	localStorage.setItem(
		STORAGE_KEY,
		JSON.stringify({ data: state, version: VERSION })
	)
}

export function loadState(): State | undefined {
	const storage = localStorage.getItem(STORAGE_KEY)
	if (storage) {
		const parsed: { data: State; version: string } = JSON.parse(storage)
		if (VERSION === parsed.version) return parsed.data
	}
}
