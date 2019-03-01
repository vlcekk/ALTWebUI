import Data from '../interfaces/Data'
import Import from '../interfaces/Import'
import JSON from './import/json'
import JSONXSTATE from './import/json-xstate'
import TXT from './import/txt'
import TXTFIT from './import/txt-fit'

export type Variant = 'json' | 'json-xstate' | 'txt' | 'txt-fit'

export function loadData(data: string, variant: Variant) {
	let importType: Import

	switch (variant) {
		case 'json':
			importType = JSONXSTATE
			break
		case 'json-xstate':
			importType = JSONXSTATE
			break
		case 'txt':
			importType = JSONXSTATE
			break
		case 'txt-fit':
			importType = JSONXSTATE
			break
		default:
			importType = JSONXSTATE
			break
	}

	return importType.importData(data)
}
