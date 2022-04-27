import { Set } from 'immutable'
import peggy from 'peggy'
import GrammarData from 'interfaces/GrammarData'
import { grammar as pegForGrammar } from 'utils/alt/import/grammars/grammar'

function parse(input: string, grammar: string) {
    const parser = peggy.generate(grammar, {
    	grammarSource: grammar,
        output: 'parser',
    })

    return parser.parse(input)
}

export function parseGrammar(input: string): GrammarData {
    const res = parse(input, pegForGrammar)
	return { ...res, nonterminals: Set.of(...res.nonterminals), terminals: Set.of(...res.terminals) } // FIXME: Create set in the parser
}
