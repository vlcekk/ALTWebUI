import State from './State'
import Transition from './Transition'

export default interface Data {
	initialStates: string[]
	finalStates: string[]
	states: { [key: string]: State }
	transitions: { [key: string]: Transition }
}
