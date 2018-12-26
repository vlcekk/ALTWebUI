import State from './State'
import Transition from './Transition'

export default interface Data {
	initialState: string
	states: { [key: string]: State }
	transitions: { [key: string]: Transition }
}
