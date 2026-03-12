import { AutomatonTransition, SymbolOrEpsilon, CoreAutomaton, Symbol } from "./Automaton";

export interface PushdownAutomatonTransition extends AutomatonTransition {
    push: SymbolOrEpsilon[]
    pop: SymbolOrEpsilon[]
}

export default interface PushdownAutomaton extends CoreAutomaton<PushdownAutomatonTransition> {
    stackAlphabet: Symbol[]
    stackSymbol?: Symbol
}


export const emptyPushdownAutomaton: PushdownAutomaton = {
    type: 'DPDA',
    states: [],
    alphabet: [],
    stackAlphabet: [],
    transitions: [],
    initialStates: [],
    finalStates: [],
}
