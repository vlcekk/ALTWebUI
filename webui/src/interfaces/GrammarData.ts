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

export interface Rule {
	left: string
	right: string
}

export interface GrammarRule extends Rule {
	id: string
}

export default interface GrammarData {
	initialSymbol: string
	type: GrammarType
	terminals: string[]
	nonterminals: string[]
	rules: GrammarRule[]
}

export const emptyGrammar: GrammarData = {
	initialSymbol: '',
	type: 'RIGHT_RG',
	terminals: [],
	nonterminals: [],
	rules: []
}