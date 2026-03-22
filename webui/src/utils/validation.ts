import { Set } from 'immutable'
import { EPSILON_CHAR } from 'interfaces/Automaton'
import { AutomatonSuperType } from 'interfaces/AutomatonTypes'
import { Row, TableError } from 'interfaces/TableRow'
import { get1DIndex } from 'utils/automatonTable'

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
	return /^[A-Z]/.test(word)
}

/**
 * Validates allowed symbols in symbols
 * @param symbols
 */
export const validateSymbols = (symbols: Set<string>) => {
	symbols.forEach(symbol => validateSymbol(symbol))
}
export const validateSymbol = (symbol: string) => {
	const digits = /^[0-9]/
	const allDigits = /^[0-9]+$/

	if (digits.test(symbol) && !allDigits.test(symbol))
		throw new Error('Symbol consisting of both digits and characters can not start with a number')
	if (/(\(|\)|{|}|-)/.test(symbol))
		throw new Error('Symbol contains forbidden character')
}

/**
 * Validates automaton data from form
 * @param symbols
 * @param table
 */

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



const digits = /^[0-9]/
const allDigits = /^[0-9]+$/

//TODO add JSDoc

export const validateAutomatonSymbols = (symbols: string[], errors: TableError[], tableType: AutomatonSuperType) => {

	let symbolRegex: RegExp

	if (tableType === "PDA") {
		symbolRegex = /[|\\\-()=*`!@$%^&+?'"<>\s]/
	} else {
		symbolRegex = /[|\\/\-()=*`!@#$%^&+?'"<>\s]/
	}
	symbols.forEach((symbol, index) => {
		const name = symbol.trim()

		if (name === '') {
			errors.push({ cellType: 'symbol', cell1DIndex: index, text: `Symbol "${name}" is empty string` })
		}

		if (symbolRegex.test(name) && name !== EPSILON_CHAR) {
			errors.push({ cellType: 'symbol', cell1DIndex: index, text: `Symbol "${name}" contains a forbidden character` })
		}

		if (digits.test(name) && !allDigits.test(name)) {
			errors.push({ cellType: 'symbol', cell1DIndex: index, text: `Symbol "${name}" can not start with a digit unless the symbol is all digits` })
		}

		if (symbols.some((e, idx) => index != idx && e === symbol)) {
			errors.push({ cellType: 'symbol', cell1DIndex: index, text: `Symbol "${name}" is specified multiple times` })
		}
	})
}

export const validateAutomatonRows = (table: Row[], errors: TableError[], tableType: AutomatonSuperType) => {


	let spaceInStateNameRegex: RegExp
	let transitionRegex: RegExp
	let stateNameRegex: RegExp

	if (tableType === "PDA") {
		spaceInStateNameRegex = /[^\/]*?\s[^\/]*?\/.*\/.*\//g
		// allows # for #E
		stateNameRegex = /[|\\\-()=*`!@$%^&+?'"<>\s]/
		transitionRegex = /[\\\-()=*`!@$%^&+?'"<>]/
	} else {
		spaceInStateNameRegex = /\s/g
		stateNameRegex = /[|\\/\-()=*`!@#$%^&+?'"<>\s]/
		transitionRegex = /[\\/\-()=*`!@#$%^&+?'"<>]/
	}

	const width = table.length > 0
		? table[0].transitions.length + 1 //for the stateName column
		: 0


	table.forEach((row, index) => {
		const name = row.name.trim()

		//check state name
		if (stateNameRegex.test(name)) {
			errors.push({ cellType: 'table', cell1DIndex: get1DIndex(index, width, 0), text: `State name "${name}" contains invalid character` })
		}
		if (digits.test(name) && !allDigits.test(name)) {
			errors.push({ cellType: 'table', cell1DIndex: get1DIndex(index, width, 0), text: `State name "${name}" can not start with a digit unless the symbol is all digits` })
		}

		//check transitions
		row.transitions.forEach((field, fieldIndex) => {
			const states = field

			states.forEach((target) => {
				if (spaceInStateNameRegex.test(target)) {
					errors.push({ cellType: 'table', cell1DIndex: get1DIndex(index, width, fieldIndex + 1), text: `State name "${target}" in transitions contains a whitespace` })
				}
				if (transitionRegex.test(target)) {
					errors.push({ cellType: 'table', cell1DIndex: get1DIndex(index, width, fieldIndex + 1), text: `State name "${target}" in transitions contains a forbidden character` })
				}
				if (digits.test(target) && !allDigits.test(target)) {
					errors.push({ cellType: 'table', cell1DIndex: get1DIndex(index, width, fieldIndex + 1), text: `State name "${target}" can not start with a digit unless the symbol is all digits` })
				}
			})

			if (table.some((r, idx) => index != idx && r.name === row.name)) {
				errors.push({ cellType: 'table', cell1DIndex: get1DIndex(index, width, 0), text: `State name "${name}" is specified multiple times` })
			}
		})

		if (!table.some(row => row.type === 'in' || row.type === 'inout')) {
			errors.push({ cellType: 'table', cell1DIndex: get1DIndex(0, width, 0), text: `No initial state` })
		}
	})

}