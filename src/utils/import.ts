import Data from '../interfaces/Data'
import Import from '../interfaces/Import'
import JSONBASIC from './import/json'
import JSONXSTATE from './import/json-xstate'
import TXT from './import/txt'
import TXTFIT from './import/txt-fit'

import validateJSONBASIC from './validation/json'
import validateJSONXSTATE from './validation/json-xstate'
import validateTXT from './validation/txt'
import validateTXTFIT from './validation/txt-fit'

export type Variant = 'json' | 'json-xstate' | 'txt' | 'txt-fit'

export function loadData(data: string, filetype: string) {
	let variant: Variant | undefined
	let importType: Import
	let valid = true

	if (filetype === 'json') {
		const obj = JSON.parse(data)

		if (obj.hasOwnProperty('id')) {
			variant = 'json-xstate'
			valid = validateJSONXSTATE(obj)
		} else {
			variant = 'json'
			valid = validateJSONBASIC(obj)
		}
	} else if (filetype === 'txt') {
		const txtType = data.slice(0, 2)
		const arr = data.split('\n').map(l => l.split('\t'))

		if (txtType === 'FA') {
			variant = 'txt-fit'
			valid = validateTXTFIT(arr)
		} else {
			variant = 'txt'
			valid = validateTXT(arr)
		}
	} else {
		console.log('Wrong filetype')
	}

	if (!valid) return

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
			importType = TXTFIT
			break
		default:
			importType = { importData: () => ({} as Data) }
			break
	}

	return importType.importData(data)
}
