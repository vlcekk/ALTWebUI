import { Set } from 'immutable'
import GrammarData, { Rule, grammarTypes, GrammarType } from 'interfaces/GrammarData'
import { ParseResult, parseToIndex, parseComposedName } from 'utils/import/alt-common'

function parseGrammarType(data: string): ParseResult {
	let i: number = 0
	while(/[A-Za-z_]/.test(data[i])) {
		i++;
	}

	return parseToIndex(data, i - 1)
}

function match(data: string, start: string): ParseResult {
	data = data.trimStart();
	if (data.startsWith(start)) {
		return parseToIndex(data, start.length - 1)
	}

	throw new Error(`match '${start}'`)
}

function parseSymbol(data: string): ParseResult {
	try {
		return parseComposedName(data)
	} catch (e : any) {
		if (e.message !== "Not a composed name") {
			console.error(e)
			throw Error("Invalid symbol name")
		}
	}

	let i = 0
	while(![" ", ",", ")", "}"].includes(data[i])) {
		i++;
	}

	return parseToIndex(data, i - 1);
}

function parseSymbolSet(data: string): {parsed: Set<string>, remaining: string} {
	let res: string[] = []

	data = match(data, "{").remaining.trimStart()

	if (data[0] != "}") {
		const firstSymbol = parseSymbol(data);
		res.push(firstSymbol.parsed)

		data = firstSymbol.remaining.trimStart()

		while (data[0] == ",") {
			data = match(data, ",").remaining.trimStart()

			const symbol = parseSymbol(data);
			res.push(symbol.parsed)
			data = symbol.remaining.trimStart()
		}
	}

	data = match(data, "}").remaining.trimStart()
	return { parsed: Set.of(...res), remaining: data }
}

function parseRhs(data: string): {parsed: string[], remaining: string} {
	let symbols: string[] = []

	while (data[0] != "|" && data[0] != "," && data[0] != "}") {
		const symbolParser = parseSymbol(data)
		data = symbolParser.remaining.trimStart()
		symbols.push(symbolParser.parsed)
	}

	return { parsed: symbols, remaining: data }
}

function parseRule(data: string): {parsed: Rule[], remaining: string} {
	let parsed: Rule[] = []
	let lhs: string[] = []

	while (!data.startsWith("->")) {
		const symbolParser = parseSymbol(data)
		data = symbolParser.remaining.trimStart()
		lhs.push(symbolParser.parsed)
	}

	const ruleDelimParser = match(data, "->")
	data = ruleDelimParser.remaining.trimStart()

	const firstRhsParser = parseRhs(data)
	data = firstRhsParser.remaining.trimStart()
	parsed.push({left: lhs.join(" "), right: firstRhsParser.parsed.join(" ")})

	if (data[0] == "|") {
		while (data[0] == "|") {
			const pipeParser = match(data, "|")
			data = pipeParser.remaining.trimStart()

			const rhsParser = parseRhs(data)
			data = rhsParser.remaining.trimStart()
			parsed.push({left: lhs.join(" "), right: rhsParser.parsed.join(" ")})
		}
	}

	return { parsed: parsed, remaining: data }
}

function parseRuleSet(data: string): {parsed: Rule[], remaining: string} {
	let res: Rule[] = []

	data = match(data, "{").remaining.trimStart()

	if (data[0] != "}") {
		const firstRule = parseRule(data);
		res = [...res, ...firstRule.parsed]
		data = firstRule.remaining.trimStart()

		while (data[0] == ",") {
			data = match(data, ",").remaining.trimStart()

			const rule = parseRule(data);
			res = [...res, ...rule.parsed]
			data = rule.remaining.trimStart()
		}
	}

	data = match(data, "}").remaining.trimStart()
	return { parsed: res, remaining: data }
}

export function parseGrammar(data: string): GrammarData {
	data = data.replace(/(\r\n|\n|\r)/gm, "");

	const grammarType = parseGrammarType(data)
	data = match(grammarType.remaining, "(").remaining.trimStart()

	const nonterminals = parseSymbolSet(data)
	data = match(nonterminals.remaining, ",").remaining.trimStart()

	const terminals = parseSymbolSet(data)
	data = match(terminals.remaining, ",").remaining.trimStart()

	const rules = parseRuleSet(data)
	data = match(rules.remaining, ",").remaining.trimStart()

	const initialSymbol = parseSymbol(data)
	data = match(initialSymbol.remaining, ")").remaining.trimStart()

	data = data.trimStart()
	if (data.length > 0) {
		throw new Error("Expected EOF");
	}

	if (grammarTypes.indexOf(grammarType.parsed as GrammarType) === -1) {
		throw new Error("Invalid grammar type '" + grammarType.parsed + "'")
	}

	return {
 		type: grammarType.parsed as GrammarType,
		nonterminals: nonterminals.parsed,
		terminals: terminals.parsed,
		rules: rules.parsed,
		initialSymbol: initialSymbol.parsed,
	}
}
