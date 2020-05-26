jest.mock('uuid', () => {
	let id = 0
	return { v4: () => (++id).toString(), reset: () => (id = 0) }
})

import uuid from 'uuid'

import StateData from '../../../interfaces/StateData'
import Map from '../../../interfaces/Map'
import State from '../../../interfaces/State'
import Transition from '../../../interfaces/Transition'

import importData from '../json'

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
const transitionMap: TransitionMap = {
	5: transition1,
	7: transition3,
	8: transition4
}

export const data: StateData = {
	states: stateMap,
	transitions: transitionMap,
	initialStates: ['1'],
	finalStates: ['2']
}

export const file: string = `{
    \"initial\": [
        \"s1\",  \"s5\"
    ],
    \"final\": [
        \"s2\",  \"s5\"
    ],
    \"states\": {
        \"s1\": {
            \"t1\": \"s2\",
            \"t2\": \"s1\",
            \"t2\": \"s5\"
        },
        \"s2\": {
            \"t3\": \"s3\"
        },
        \"s3\": {},
        \"s4\": {
            \"t4\": \"s1\"
        }
    }
}`

describe('import json', () => {
	beforeEach(() => (uuid as any).reset())
	
	it('converts', () => {
		expect(importData(file)).toEqual(data)
	})

	afterAll(() => jest.resetModules())
})
