import State from './State'
import Transition from './Transition'

export interface StateMap {
	[key: string]: State
}

export interface TransitionMap {
	[key: string]: Transition
}

export default interface Data {
	initialStates: string[]
	finalStates: string[]
	states: StateMap
	transitions: TransitionMap
}
