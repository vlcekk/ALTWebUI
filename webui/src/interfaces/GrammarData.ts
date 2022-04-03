import { AlibType } from 'interfaces/Algorithms'
import { Set } from 'immutable'

export const grammarTypes = [
	'RIGHT_RG',
	'LEFT_RG',
	'CFG',
	'GNF',
	'CNF',
	'RIGHT_LG',
	'LEFT_LG',
	'EpsilonFreeCFG'
] as const

export type GrammarType = typeof grammarTypes[number]

type GrammarAlibTypeMap = {
	[key: string]: AlibType
}

export const grammarTypeMap: GrammarAlibTypeMap = {
	RIGHT_RG: 'grammar::RightRG',
	LEFT_RG: 'grammar::LeftRG',
	CFG: 'grammar::CFG',
	GNF: 'grammar::GNF',
	CNF: 'grammar::CNF',
	RIGHT_LG: 'grammar::RightLG',
	LEFT_LG: 'grammar::LeftLG',
	EpsilonFreeCFG: 'grammar::EpsilonFreeCFG'
} as const

export interface Rule {
	left: string
	right: string
}

export default interface GrammarData {
	initialSymbol: string
	type: GrammarType
	terminals: Set<string>
	nonterminals: Set<string>
	rules: Rule[]
}

export const emptyGrammar: GrammarData = {
	initialSymbol: '',
	type: 'RIGHT_RG',
	terminals: Set(),
	nonterminals: Set(),
	rules: []
}

/**
 * Create GrammarData object from initial symbol, grammar type and rules
 * @param initialSymbol
 * @param type
 * @param rules
 */
export function dataToGrammar(initialSymbol: string, type: GrammarType, rules: Rule[]) {
	//split symbols to string array by space and pipe delimiter
	let tokens = rules.reduce((acc, current) => {
		const left = current.left.split(/[ |]+/)
		const right = current.right.split(/[ |]+/)
		acc = acc.concat(left).concat(right)
		return acc
	}, Set<string>())

	//delete epsilon
	tokens = tokens.delete('')

	const terminals = tokens.filter(token => token === token.toLowerCase())
	const nonterminals = tokens.filter(token => token === token.toUpperCase())

	return {
		initialSymbol: initialSymbol,
		type: type,
		rules: rules,
		terminals: terminals,
		nonterminals: nonterminals
	}
}

function setOfSymbolsToString(data: Set<string>) {
	return '{' + data.join(',') + '}'
}

function rulesToString(data: Rule[]) {
	let stringRules = data.reduce((acc, current) => {
		acc = acc.concat(current.left.concat(' -> ').concat(current.right)).concat(',')
		return acc
	}, '')

	stringRules = stringRules.slice(0, -1)

	return '{' + stringRules + '}'
}

/**
 * Transform GrammarData object to language of string::Parse algorithm
 * @param data
 */
export function grammarToString(data: GrammarData) {
	return data.type + '('
		+ setOfSymbolsToString(data.nonterminals) + ','
		+ setOfSymbolsToString(data.terminals) + ','
		+ rulesToString(data.rules) + ','
		+ data.initialSymbol + ')'
}