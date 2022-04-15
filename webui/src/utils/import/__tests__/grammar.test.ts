import { Set } from 'immutable'
import { parseGrammar } from 'utils/import/grammar'
import GrammarData from 'interfaces/GrammarData'

const data1 = `CFG (
{S, A, B, C},
{a, b, c, d, e},
{S -> C d e S e | d d B | c A,
A -> C d | b b,
B -> b a C d |,
C -> A c a | a
},
S)`;

const expected1: GrammarData = {
	initialSymbol: 'S',
	type: 'CFG',
	nonterminals: Set.of('S', 'A', 'B', 'C'),
	terminals: Set.of('a', 'b', 'c', 'd', 'e'),
	rules: [
		{ left: 'S', right: 'C d e S e' },
		{ left: 'S', right: 'd d B' },
		{ left: 'S', right: 'c A' },
		{ left: 'A', right: 'C d' },
		{ left: 'A', right: 'b b' },
		{ left: 'B', right: 'b a C d' },
		{ left: 'B', right: '' },
		{ left: 'C', right: 'A c a' },
		{ left: 'C', right: 'a' },
	]
};

const data2 = `RIGHT_RG (
{S', S, A},
{a, b},
{
	S' -> a S | | b S,
	S -> a,
	A -> a
},
S')`;

const expected2: GrammarData = {
	initialSymbol: 'S\'',
	type: 'RIGHT_RG',
	nonterminals: Set.of('S\'', 'S', 'A'),
	terminals: Set.of('a', 'b'),
	rules: [
		{ left: 'S\'', right: 'a S' },
		{ left: 'S\'', right: '' },
		{ left: 'S\'', right: 'b S' },
		{ left: 'S', right: 'a' },
		{ left: 'A', right: 'a' }
	]
};

const data3 = `RIGHT_RG (
{
	((InitialStateLabel), 0),
	(a, 1),
	(b, 2)
},
{a, b},
{
	((InitialStateLabel), 0) -> a | a (a, 1) | b | b (b, 2)
},
((InitialStateLabel), 0)
)`

const expected3: GrammarData = {
	initialSymbol: '((InitialStateLabel), 0)',
	type: 'RIGHT_RG',
	nonterminals: Set.of('((InitialStateLabel), 0)', '(a, 1)', '(b, 2)'),
	terminals: Set.of('a', 'b'),
	rules: [
		{ left: '((InitialStateLabel), 0)', right: 'a' },
		{ left: '((InitialStateLabel), 0)', right: 'a (a, 1)' },
		{ left: '((InitialStateLabel), 0)', right: 'b' },
		{ left: '((InitialStateLabel), 0)', right: 'b (b, 2)' }
	]
};

const data4 = "RIGHT_RG ( {A}, {a}, {}, A) ooops"

const data5 = "RIGHT_RGFFFFFFF ( {A}, {a}, {}, A)"

describe('import alt-grammar', () => {
	it('converts CFG', () => {
		expect(parseGrammar(data1)).toEqual(expected1)
	})
	it('converts RightRG', () => {
		expect(parseGrammar(data2)).toEqual(expected2)
	})
	it('converts RightRG with composed names', () => {
		expect(parseGrammar(data3)).toEqual(expected3)
	})
	it('throws when not an EOF after parsing', () => {
		expect(() => parseGrammar(data4)).toThrow('Expected EOF')
	})
	it('throws on invalid grammar type', () => {
		expect(() => parseGrammar(data5)).toThrow("Invalid grammar type 'RIGHT_RGFFFFFFF'")
	})

	afterAll(() => jest.resetModules())
})
