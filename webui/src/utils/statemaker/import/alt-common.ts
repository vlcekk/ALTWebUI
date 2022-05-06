export interface ParseResult {
	parsed: string
	remaining: string
}

/** Parses string to index
 *
 * @param str String to parse
 * @param index index to parse to
 */
export const parseToIndex = (str: string, index: number): ParseResult => ({
	parsed: str.substring(0, index + 1),
	remaining: str.substring(index + 1)
})

const closingSymbolMap: { [key: string]: string } = {
	'(': ')',
	'[': ']',
	'{': '}',
	'<': '>'
}

/** Parses state name that is enclosed in parentheses, for example when the state name is a set
 *
 * @param data String to parse from
 */
export const parseComposedName = (data: string): ParseResult => {
	if (!Object.keys(closingSymbolMap).includes(data[0])) {
		throw Error("Not a composed name")
	}

	let stack: string[] = []
	let i = 0;

	while(i < data.length) {
		if (Object.keys(closingSymbolMap).includes(data[i])) {
			stack.push(data[i])
		} else if(Object.values(closingSymbolMap).includes(data[i])) {
			if (stack.length > 0 && closingSymbolMap[stack[stack.length - 1]] === data[i]) {
				stack.pop()

				if (stack.length === 0) {
					return parseToIndex(data, i);
				}
			} else {
				throw Error("Unpaired parentheses in name '" + data + "'")
			}
		}

		i += 1;
	}

	throw Error("Invalid parentheses name")
}
