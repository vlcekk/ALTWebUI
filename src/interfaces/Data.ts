import Map from './Map'
import State from './State'
import Transition from './Transition'

export type StateMap = Map<State>
export type TransitionMap = Map<Transition>

export default interface Data {
	initialStates: string[]
	finalStates: string[]
	states: StateMap
	transitions: TransitionMap
}
