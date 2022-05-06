import { ImportFn } from 'interfaces/Transformations'
import { parseAutomaton } from 'utils/alt/import/parsers'

/**
 * Convert txt-fit data string to data object
 */
const importData: ImportFn = (dataString: string) => {
	return parseAutomaton(dataString)
}

export default importData
