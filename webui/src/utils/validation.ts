import { Set } from 'immutable'
import { Row, splitTransitions } from 'interfaces/TableRow'
import { EPSILON_CHAR } from 'interfaces/Automaton'

/**
 * Checks if object has p property
 *
 * @param {Object} obj
 * @param {string} p
 */
export const hasProperty = (obj: Object, p: string) =>
	obj.hasOwnProperty(p) ? [] : ['Missing property: ' + p]

/**
 * Check if object has all properties
 *
 * @param {string[]} props
 */
export const hasProperties = (props: string[]) => (obj: Object) =>
	props.reduce<string[]>((acc, p) => [...acc, ...hasProperty(obj, p)], [])

/**
 * Check if object has more keys
 *
 * @param {string[]} keys
 */
export const unidentKeys = (keys: string[]) => (obj: Object) =>
	Object.keys(obj)
		.filter(k => !keys.includes(k))
		.map(k => 'Unidentified key: ' + k)

/**
 * Check if value is of type from types
 *
 * @template T
 * @param {T} value
 * @param {string[]} types
 */
export const validateType = <T>(value: T, types: string[]) =>
	types.reduce<boolean>((a, t) => a || typeof value === t, false)
		? []
		: [value + ' is not ' + types.join(' or ')]

/**
 * Check if all values are of types
 *
 * @param {string[]} types
 */
export const validateTypes = (types: string[]) => <T>(values: T[]) =>
	values.reduce<string[]>((acc, v) => [...acc, ...validateType(v, types)], [])

/** Check if values are of types string or number */
export const validateTypesName = validateTypes(['string', 'number'])
/** Check if values are of type object */
export const validateTypesData = validateTypes(['object'])

type Getter = (prop: Object) => Object | string[]
type Validate = (data: any) => string[]
/**
 * Apply validation of each item in array of object identified by getter
 *
 * @param {any[]} data
 * @param {Getter} getter
 * @param {Validate} validate
 */
export const validateProp = (data: any[], getter: Getter, validate: Validate) =>
	data.reduce<string[]>(
		(acc, prop) => [...acc, ...validate(getter(prop))],
		[]
	)

/**
 * Check if array has at least length
 *
 * @param {any[]} arr
 * @param {number} length
 * @param {string} err
 */
const hasLength = (arr: any[], length: number, err: string) =>
	arr.length === length ? [] : [`${err}: length error (not ${length})`]
/**
 * Check if array is of strings
 *
 * @param {any[]} arr
 * @param {string} err
 */
const isChildrenString = (arr: any[], err: string) =>
	arr.reduce((acc, curr) => acc && typeof curr === 'string', true)
		? []
		: [`${err}: type error (not string)`]

/**
 * Check if array has length and is of strings
 *
 * @param {string} err
 */
export const validateStringArr = (err: string) => (
	arr: string[][],
	length: number
) =>
	arr.reduce<string[]>(
		(acc, curr, id) => [
			...acc,
			...hasLength(curr, length, err + ' ' + id),
			...isChildrenString(curr, err + ' ' + id)
		],
		[]
	)

/**
 * Check if all values in array are in array of data
 *
 * @param {string[]} arr
 * @param {string} err
 */
export const existsInArr = (arr: string[], err: string) => (data: string[]) =>
	arr.reduce<string[]>(
		(acc, curr) =>
			data.includes(curr)
				? acc
				: [...acc, err + " doesn't exist - " + curr],
		[]
	)

/**
 * Check if array has empty string
 *
 * @param {string[]} arr
 * @param {string} err
 */
export const hasEmptyString = (arr: string[], err: string) =>
	arr.reduce<string[]>(
		(acc, curr) =>
			curr === '' ? [...acc, err + " can't be empty string"] : acc,
		[]
	)


export function isFirstUpper(word: string) {
	return /^[A-Z]/.test( word)
}

/**
 * Validates allowed symbols in symbols
 * @param symbols
 */
export const validateSymbols = (symbols: Set<string>) => {
	if (symbols.some((symbol) => /^\d/.test(symbol)))
		throw new Error('Do not use digit at the beginning of a symbol')
	else if (symbols.some((symbol) => /(\(|\)|^\d|{|}|-)/.test(symbol)))
		throw new Error('Symbol contains forbidden character')
	return
}

/**
 * Validates automaton data from form
 * @param symbols
 * @param table
 */
export const validateAutomatonTable = (symbols: string[], table: Row[]) => {
	const transitionRegex = /[\\/\-()=*`!@#$%^&+?'"<>]/g
	const regex = /[|\\/\-()=*`!@#$%^&+?'"<>\s]/g
	const digits = /^[0-9]/g
	const allDigits = /^[0-9]+$/g

	//check symbols
	for (let symbol of symbols) {
		const name = symbol.trim()
		if (regex.test(name) && name !== EPSILON_CHAR) {
			throw new Error('Symbol contains a forbidden character')
		} else if (digits.test(name) && !allDigits.test(name)) {
			console.log(name, allDigits.test(name))
			throw new Error('Symbol cannot start with a digit unless the symbol is all digits')
		}
	}

	let hasInitial = false

	for (let row of table) {
		const name = row.name.trim()
		//check state name
		if (regex.test(name)) {
			throw new Error('State name contains a forbidden character')
		}
		else if (digits.test(name)) {
			throw new Error('State name starts with a digit')
		}

		if (row.type === 'in' || row.type === 'inout')
			hasInitial = true

		//check transitions
		for (let field of row.transitions) {
			const states = splitTransitions(field)

			if (states.some((state) => /\s/g.test(state))) {
				throw new Error('State name in transitions contains a whitespace')
			} else if (states.some((state) => transitionRegex.test(state))) {
				throw new Error('State name in transitions contains a forbidden character')
			} else if (states.some((state) => digits.test(state))) {
				throw new Error('State name in transitions starts with a digit')
			}
		}
	}

	if (!hasInitial)
		throw new Error('Missing initial state')
}

/**
 * Check if initial symbol is present and nonterminal
 * @param initialSymbol
 */
export const validateInitialSymbol = (initialSymbol: string) => {
	if (initialSymbol === '') {
		throw new Error('Please fill in initial symbol')
	} else if (!isFirstUpper(initialSymbol)) {
		throw new Error('Initial symbol must be nonterminal')
	}
}
