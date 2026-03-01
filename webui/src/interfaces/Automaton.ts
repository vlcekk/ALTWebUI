import { AutomatonType } from 'interfaces/AutomatonTypes'

type State = string
export type Symbol = string

export const EPSILON_CHAR = "#E"
type Epsilon = typeof EPSILON_CHAR
export type SymbolOrEpsilon = Symbol | Epsilon

export interface AutomatonTransition {
	symbol: SymbolOrEpsilon
	from: State
	to: State
}

export interface CoreAutomaton<T extends AutomatonTransition> {
	type: AutomatonType
	states: State[]
	alphabet: Symbol[]
	initialStates: State[]
	finalStates: State[]
	transitions: T[]
}

export default interface Automaton extends CoreAutomaton<AutomatonTransition> {
}

export const emptyAutomaton: Automaton = {
	type: 'DFA',
	states: [],
	alphabet: [],
	transitions: [],
	initialStates: [],
	finalStates: [],
}
