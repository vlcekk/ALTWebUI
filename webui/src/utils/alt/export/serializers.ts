import Automaton from 'interfaces/Automaton'
import PushdownAutomaton from 'interfaces/PushdownAutomaton'
import { EPSILON_CHAR } from 'interfaces/Automaton'

export const serializeAutomaton = (automaton: Automaton | PushdownAutomaton): string => {
	let res: string = ""

	if (automaton.type === 'DPDA' || automaton.type === 'NPDA') {
		const pd = automaton as PushdownAutomaton
		const stackSym = pd.stackSymbol || pd.stackAlphabet[0] || ''
		res = res.concat(`${automaton.type}(${stackSym}) `).concat(automaton.alphabet.join(" ")).concat("\n")
	} else {
		res = res.concat(`${automaton.type} `).concat(automaton.alphabet.join(" ")).concat("\n")
	}

	res = res.concat(automaton.states.reduce((acc, state) => {
		let row: string = ""

		if (automaton.initialStates.indexOf(state) >= 0) {
			row = row.concat(">")
		}

		if (automaton.finalStates.indexOf(state) >= 0) {
			row = row.concat("<")
		}

		row = row.concat(state).concat(" ")

		const cells = automaton.alphabet.reduce((acc, symb) => {
			const outgoing = automaton.transitions.filter(tr => tr.symbol === symb && tr.from === state)
			const items = outgoing.map(tr => {
				const pd = tr as any
				if (pd.pop !== undefined) {
					const pop = pd.pop.length ? pd.pop.join(' ') : EPSILON_CHAR
					const push = pd.push.length ? pd.push.join(' ') : EPSILON_CHAR
					return `${pd.to}/${pop}/${push}/`
				}
				return pd.to
			})
			return [
				...acc,
				items.length > 0 ? items.join("|") : "-"
			]
		}, [] as string[])

		return acc.concat(row.concat(cells.join(" ")).concat("\n"))
	}, ""))

	return res
}
