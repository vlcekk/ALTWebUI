jest.mock('uuid', () => {
	let id = 0
	return { v4: () => (++id).toString(), reset: () => (id = 0) }
})

import uuid from 'uuid'
import importData from 'utils/import/automaton-txt-fit'

import StateData from '../../../interfaces/StateData'
import Map from '../../../interfaces/Map'
import State from '../../../interfaces/State'
import Transition from '../../../interfaces/Transition'

type StateMap = Map<State>
type TransitionMap = Map<Transition>

const stateMapFactory = (...args: { id: string; name: string }[]): StateMap =>
	args.reduce(
		(acc, val) => ({
			...acc,
			[val.id]: { ...val, position: { x: 0, y: 0 }, size: 0 }
		}),
		{}
	)

const stateMap = stateMapFactory(
	{ id: '1', name: 's1' },
	{ id: '2', name: 's2' },
	{ id: '3', name: 's3' },
	{ id: '4', name: 's4' }
)

const transition1: Transition = {
	id: '5',
	name: 't1',
	startState: '1',
	endState: '2'
}
const transition2: Transition = {
	id: '6',
	name: 't2',
	startState: '1',
	endState: '1'
}
const transition3: Transition = {
	id: '7',
	name: 't3',
	startState: '2',
	endState: '3'
}
const transition4: Transition = {
	id: '9',
	name: 't4',
	startState: '4',
	endState: '1'
}
const transition5: Transition = {
	id: '9',
	name: 't5',
	startState: '4',
	endState: '1a'
}
const transition6: Transition = {
	id: '10',
	name: 't4',
	startState: '4',
	endState: '2'
}
const transitionMap: TransitionMap = {
	5: transition1,
	6: transition2,
	7: transition3,
	9: transition4
}

export const data: StateData = {
	states: stateMap,
	transitions: transitionMap,
	initialStates: ['1'],
	finalStates: ['1', '2']
}

export const file: string = `DFA	t1	t2	t3	t4
><s1	s2	s1	-	-
<s2	-	-	s3	-
s3	-	-	-	-
s4	-	-	s5	s1`

const NFA: StateData = {
	states: stateMapFactory({ id: '1', name: 'a' }, { id: '2', name: 'b' }),
	transitions: {
		3: {
			id: '3',
			name: '1',
			startState: '1',
			endState: '2'
		},
		4: {
			id: '4',
			name: '1',
			startState: '1',
			endState: '1'
		},
		5: {
			id: '5',
			name: '0',
			startState: '1',
			endState: '1'
		}
	},
	initialStates: ['1'],
	finalStates: ['2']
}

const NFAFile = `NFA	1	0
>a	b|a	a
<b	-	-`

const setDFA: StateData = {
	states: stateMapFactory(
		{ id: '1', name: '{a}' },
		{ id: '2', name: '{a, b}' }
	),
	transitions: {
		3: {
			id: '3',
			name: '0',
			startState: '1',
			endState: '1'
		},
		4: {
			id: '4',
			name: '1',
			startState: '1',
			endState: '2'
		},
		5: {
			id: '5',
			name: '0',
			startState: '2',
			endState: '1'
		},
		6: {
			id: '6',
			name: '1',
			startState: '2',
			endState: '2'
		}
	},
	initialStates: ['1'],
	finalStates: ['2']
}

const DFASetFile = `DFA 0 1
>{a} {a} {a, b}
<{a, b} {a} {a, b}\n\n`


const GluskovNFA: StateData = {
	states: stateMapFactory(
		{ id: '1', name: '((InitialStateLabel), 0)' },
		{ id: '2', name: '(a, 1)' },
		{ id: '3', name: '(b, 2)' },
		{ id: '4', name: '(c, 3)' },
		{ id: '5', name: '(b, 4)' },
	),
	transitions: {
		6: {
			id: '6',
			name: 'a',
			startState: '1',
			endState: '2'
		},
		7: {
			id: '7',
			name: 'b',
			startState: '1',
			endState: '3'
		},
		8: {
			id: '8',
			name: 'c',
			startState: '1',
			endState: '4'
		},
		9: {
			id: '9',
			name: 'b',
			startState: '2',
			endState: '3'
		},
		10: {
			id: '10',
			name: 'b',
			startState: '2',
			endState: '5'
		},
		11: {
			id: '11',
			name: 'c',
			startState: '4',
			endState: '4'
		},
	},
	initialStates: ['1'],
	finalStates: ['3', '4', '5']
}
const GlushkovNFAFile = `NFA a b c
>((InitialStateLabel), 0) (a, 1) (b, 2) (c, 3)
(a, 1) - (b, 2)|(b, 4) -
<(b, 2) - - -
<(c, 3) - - (c, 3)
<(b, 4) - - -`

const MultipleDigitStates: StateData = {
	states: stateMapFactory(
		{ id: '1', name: '111' },
		{ id: '2', name: '777' },
		{ id: '3', name: '3' },
		{ id: '4', name: '3150' },
	),
	transitions: {
		5: { id: '5', name: 'a', startState: '1', endState: '2' },
		6: { id: '6', name: 'a', startState: '1', endState: '3' },
		7: { id: '7', name: 'c', startState: '1', endState: '4' },
		8: { id: '8', name: 'c', startState: '1', endState: '3' },

		9: { id: '9', name: 'c', startState: '2', endState: '3' },

		10: { id: '10', name: 'a', startState: '4', endState: '2' },
		11: { id: '11', name: 'a', startState: '4', endState: '4' },
		12: { id: '12', name: 'b', startState: '4', endState: '2' },
		13: { id: '13', name: 'b', startState: '4', endState: '4' },
		14: { id: '14', name: 'c', startState: '4', endState: '3' },
	},
	initialStates: ['1', '2'],
	finalStates: ['4'],
}

const MultipleDigitStatesFile = `MISNFA a b c
>111 777|3 - 3150|3
>777 - - 3
3 - - -
<3150 777|3150 777|3150 3`

describe('import txt-fit', () => {
	beforeEach(() => (uuid as any).reset())

	it('converts DFA', () => {
		expect(importData(file)).toEqual(data)
	})

	it('converts NFA', () => {
		expect(importData(NFAFile)).toEqual(NFA)
	})

	it('converts DFA with set syntax', () => {
		expect(importData(DFASetFile)).toEqual(setDFA)
	})

	it('converts GlushkovNFA', () => {
		expect(importData(GlushkovNFAFile)).toEqual(GluskovNFA)
	})

	it('converts an NFA with states identified by a sequence of numbers', () => {
		expect(importData(MultipleDigitStatesFile)).toEqual(MultipleDigitStates)
	})

	afterAll(() => jest.resetModules())
})
