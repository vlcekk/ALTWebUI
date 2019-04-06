import { State } from '../reducers/data'

const STORAGE_KEY = 'statemaker'
const STORAGE_KEY_EXPLORE = STORAGE_KEY + '_explore'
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

export function getExploreValue(): boolean {
	const storage = localStorage.getItem(STORAGE_KEY_EXPLORE)
	if (storage) {
		const parsed: { show: boolean } = JSON.parse(storage)
		return parsed.show
	}
	return false
}

export function toggleExplore() {
	const show = !getExploreValue()
	localStorage.setItem(STORAGE_KEY_EXPLORE, JSON.stringify({ show }))
	return show
}
