import IState from '../interfaces/State'
import ITransition from '../interfaces/Transition'
import Data from '../interfaces/Data'
import { State as Canvas } from '../reducers/canvas'

interface DataMap<T> {
	[key: string]: T
}

function hasNoName(el: { name: string }) {
	return el.name === ''
}

function hasSameName(states: DataMap<IState>, state: IState) {
	return Object.values(states).some(
		s => s.name === state.name && s.id !== state.id
	)
}

export function hasStateError(states: DataMap<IState>, state?: IState) {
	return state !== undefined
		? hasNoName(state) || hasSameName(states, state)
		: false
}

function hasSameNameTransition(
	transitions: DataMap<ITransition>,
	transition: ITransition
) {
	return Object.values(transitions).some(
		t =>
			t.name === transition.name &&
			t.id !== transition.id &&
			t.startState === transition.startState &&
			t.endState === transition.endState
	)
}

export function hasTransitionError(
	transitions: DataMap<ITransition>,
	transition?: ITransition
) {
	return transition !== undefined
		? hasNoName(transition) ||
				hasSameNameTransition(transitions, transition)
		: false
}

function noNameReducer(
	map: DataMap<{ id: string; name: string }>,
	shownId: string,
	name: string
) {
	return Object.values(map).reduce(
		(e, s) =>
			hasNoName(s) && s.id !== shownId
				? [...e, name + ' has no name']
				: e,
		[] as string[]
	)
}

function sameNameReducer(map: DataMap<IState>, shownId: string) {
	return Object.values(map).reduce(
		(e, s) => {
			const error = 'Multiple states with name: ' + s.name
			return hasSameName(map, s) && !e.includes(error) && s.id !== shownId
				? [...e, error]
				: e
		},
		[] as string[]
	)
}

function sameNameTransitionReducer(map: DataMap<ITransition>, shownId: string) {
	return Object.values(map).reduce(
		(e, t) => {
			const error = 'Multiple transitions from state with name: ' + t.name
			return hasSameNameTransition(map, t) &&
				!e.includes(error) &&
				t.id !== shownId
				? [...e, error]
				: e
		},
		[] as string[]
	)
}

export function getErrors(state: Data, canvas: Canvas): string[] {
	let errors: string[] = []

	errors = [
		...errors,
		...noNameReducer(state.states, canvas.selectedState, 'State')
	]
	errors = [
		...errors,
		...noNameReducer(
			state.transitions,
			canvas.selectedTransition,
			'Transition'
		)
	]
	errors = [...errors, ...sameNameReducer(state.states, canvas.selectedState)]
	errors = [
		...errors,
		...sameNameTransitionReducer(
			state.transitions,
			canvas.selectedTransition
		)
	]

	return errors
}
