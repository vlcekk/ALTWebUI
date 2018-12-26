import { State } from './canvas'

const STORAGE_KEY = 'state'

export function persistState(state: State) {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function loadState(): State | undefined {
	const storage = localStorage.getItem(STORAGE_KEY)
	if (storage) return JSON.parse(storage)
}
