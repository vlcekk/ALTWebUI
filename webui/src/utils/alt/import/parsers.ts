import { Map, Set } from 'immutable'
import peggy from 'peggy'
import { v4 as uuidv4 } from 'uuid'
import GrammarData from 'interfaces/GrammarData'
import StateData from 'interfaces/StateData'
import { grammar as pegForGrammar } from 'utils/alt/import/grammars/grammar'
import { automaton as pegForAutomaton } from 'utils/alt/import/grammars/automaton'

function createParser(peg: string) {
    return peggy.generate(peg, {
        grammarSource: peg,
        output: 'parser',
    })
}

const grammarParser = createParser(pegForGrammar)
const automatonParser = createParser(pegForAutomaton)

export function parseGrammar(input: string): GrammarData {
    const res = grammarParser.parse(input)
	return { ...res, nonterminals: Set.of(...res.nonterminals), terminals: Set.of(...res.terminals) } // FIXME: Create set in the parser
}


function toStateData(parsedAutomaton: any): StateData {
	if (!parsedAutomaton.states.every((state: any) => state.transitions.length === parsedAutomaton.alphabet.length)) {
		throw Error("Invalid row transitions length")
	}

	if (parsedAutomaton.states.filter((state: any) => state.props === "in" || state.props === "inout").length === 0) {
		throw Error("No initial state")
	}

	let stateIds = Map<string, string>()
	parsedAutomaton.states.forEach((state: any) => {
		if (!stateIds.has(state.name)) {
			stateIds = stateIds.set(state.name, uuidv4())
		}

		state.transitions.forEach((targets: string[]) => {
			targets.forEach((target: string) => {
				if (!stateIds.has(target)) {
					stateIds = stateIds.set(target, uuidv4())
				}
			})
		})
	})

	const transitions = parsedAutomaton.states.reduce((acc: any[], state: any) =>
		[
			...acc,
			...state.transitions.reduce((acc: any[], targets: any, idx: number) => [
									...acc,
									...targets.map((target: any) => {
										return {
											symbol: parsedAutomaton.alphabet[idx],
											from: state.name,
											to: target
										}
									})], [])
		], [])

	return {
		initialStates: parsedAutomaton.states.filter((state: any)=> ["in", "inout"].includes(state.props)).map((state: any) => stateIds.get(state.name)),
		finalStates: parsedAutomaton.states.filter((state: any) => ["out", "inout"].includes(state.props)).map((state: any) => stateIds.get(state.name)),
		states: stateIds.reduce((acc: any, id: any, name: any) => {
			return {
				...acc,
				[id]: {
					id: id,
					name: name,
					position: { x: 0, y: 0 },
					size: 0
				}
			}
		}, {}),
		transitions: transitions.reduce((acc: any, tr: any) => {
			const id = uuidv4()
			return {
				...acc,
				[id]: {
					id: id,
					name: tr.symbol,
					startState: stateIds.get(tr.from),
					endState: stateIds.get(tr.to),
				}
			}}, {})
	}
}

export function parseAutomaton(input: string): StateData {
    return toStateData(automatonParser.parse(input))
}
