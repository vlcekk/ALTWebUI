import GrammarData, { dataToGrammar, grammarToString, GrammarType, Rule } from 'interfaces/GrammarData'
import { Set } from 'immutable'

const initialSymbol: string = 'S'

const type: GrammarType = 'RIGHT_RG'

const rules: Rule[] = [
	{ left: 'S', right: 'a A | bb B |' },
	{ left: 'A', right: 'a A | bb B' },
	{ left: 'B', right: 'bb C' },
	{ left: 'C', right: 'ca A | a' }
]

const expectedNonterminals: Set<string> = Set.of('S', 'A', 'B', 'C' )
const expectedTerminals: Set<string> = Set.of( 'a', 'bb', 'ca')

const grammar: GrammarData = {
	initialSymbol: initialSymbol,
	type: type,
	rules: rules,
	nonterminals: expectedNonterminals,
	terminals: expectedTerminals
}

const stringGrammar = 'RIGHT_RG(' +
	'{S,A,B,C},' +
	'{a,bb,ca},' +
	'{' +
	'S -> a A | bb B |,' +
	'A -> a A | bb B,' +
	'B -> bb C,' +
	'C -> ca A | a' +
	'},' +
	'S)'

test('Create GrammarData from initial symbol, rules and data', () => {
	expect(dataToGrammar(initialSymbol, type, rules)).toEqual(grammar)
})

test('GrammarData to ALT string format', () => {
	expect(grammarToString(grammar)).toEqual(stringGrammar)
})