import StateData, { toAutomaton } from 'interfaces/StateData'
import Map from '../interfaces/Map'
import State from '../interfaces/State'
import Transition from '../interfaces/Transition'

import exportData from '../txt-fit'
import { classifyAutomaton } from 'interfaces/AutomatonTypes'

type StateMap = Map<State>
type TransitionMap = Map<Transition>

const state1: State = {
	id: '1',
	name: 's1',
	position: { x: 0, y: 0 },
	size: 0
}
const state2: State = {
	id: '2',
	name: 's2',
	position: { x: 0, y: 0 },
	size: 0
}
const state3: State = {
	id: '3',
	name: 's3',
	position: { x: 0, y: 0 },
	size: 0
}
const state4: State = {
	id: '4',
	name: 's4',
	position: { x: 0, y: 0 },
	size: 0
}
const stateMap: StateMap = {
	1: state1,
	2: state2,
	3: state3,
	4: state4
}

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
	id: '8',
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
	8: transition4
}

export const data: StateData = {
	states: stateMap,
	transitions: transitionMap,
	initialStates: ['1'],
	finalStates: ['2']
}

export const file: string = `DFA	t1	t2	t3	t4
>s1	s2	s1	-	-
<s2	-	-	s3	-
s3	-	-	-	-
s4	-	-	-	s1`

export const file2: string = `NFA	t1	t2	t3	t4	t5
>s1	s2	s1	-	-	-
<s2	-	-	s3	-	-
s3	-	-	-	-	-
s4	-	-	-	s1|s2	-`

test('expect convert data to txt-fit', () => {
	expect(exportData(data)).toEqual(file)
	expect(
		exportData({
			...data,
			initialStates: ['1'],
			finalStates: ['2'],
			transitions: {
				...data.transitions,
				9: transition5,
				10: transition6
			}
		})
	).toEqual(file2)
})

test('expect automaton type', () => {
	expect(classifyAutomaton(toAutomaton(data))).toEqual('DFA')
	expect(classifyAutomaton(toAutomaton({ ...data, initialStates: ['1', '2'] }))).toEqual('MISNFA')
	expect(
		classifyAutomaton(toAutomaton({
			...data,
			transitions: {
				...data.transitions,
				'9': { startState: '1', endState: '3', id: '9', name: '#E' }
			}
		}))
	).toEqual('ENFA')
	expect(
		classifyAutomaton(toAutomaton({
			...data,
			transitions: {
				...data.transitions,
				9: transition5,
				10: transition6
			}
		}))
	).toEqual('NFA')
})
