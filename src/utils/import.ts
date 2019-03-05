import Data from '../interfaces/Data'
import Import from '../interfaces/Import'
import JSONBASIC from './import/json'
import JSONXSTATE from './import/json-xstate'
import TXT from './import/txt'
import TXTFIT from './import/txt-fit'

export type Variant = 'json' | 'json-xstate' | 'txt' | 'txt-fit'

export function loadData(data: string, filetype: string) {
	let variant: Variant | undefined
	let importType: Import

	if (filetype === 'json') {
		const obj = JSON.parse(data) as Object

		if (obj.hasOwnProperty('id')) {
			variant = 'json-xstate'
		} else {
			variant = 'json'
		}
	} else if (filetype === 'txt') {
		const txtType = data.slice(0, 2)

		if (txtType === 'FA') {
			variant = 'txt-fit'
		} else {
			variant = 'txt'
		}
	}

	switch (variant) {
		case 'json':
			importType = JSONBASIC
			break
		case 'json-xstate':
			importType = JSONXSTATE
			break
		case 'txt':
			importType = TXT
			break
		case 'txt-fit':
			importType = JSONXSTATE
			break
		default:
			importType = { importData: () => ({} as Data) }
			break
	}

	return importType.importData(data)
}
