import Data from '../interfaces/Data'
import Import from '../interfaces/Import'
import JSONBASIC from './import/json'
import JSONXSTATE from './import/json-xstate'
import TXT from './import/txt'
import TXTFIT from './import/txt-fit'
import position from './positioning/layered'

import validateData from './validation/data'
import validateJSONBASIC from './validation/json'
import validateJSONXSTATE from './validation/json-xstate'
import validateTXT from './validation/txt'
import validateTXTFIT from './validation/txt-fit'

export type Variant = 'json' | 'json-xstate' | 'txt' | 'txt-fit'

type ReturnType = { data?: Data; errors?: string[] }
export function loadData(data: string, filetype: string): ReturnType {
	let variant: Variant | undefined
	let importType: Import
	let errors: string[] = []

	if (filetype === 'json') {
		const obj = JSON.parse(data)

		if (obj.hasOwnProperty('id')) {
			variant = 'json-xstate'
			errors = [...errors, ...validateJSONXSTATE(obj)]
		} else {
			variant = 'json'
			errors = [...errors, ...validateJSONBASIC(obj)]
		}
	} else if (filetype === 'txt') {
		const txtType = data.slice(0, 2)
		const arr = data.split('\n').map(l => l.split('\t'))

		if (txtType === 'FA') {
			variant = 'txt-fit'
			errors = [...errors, ...validateTXTFIT(arr)]
		} else {
			variant = 'txt'
			errors = [...errors, ...validateTXT(arr)]
		}
	} else {
		console.log('Wrong filetype')
	}

	if (errors.length > 0) return { errors }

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
			importType = () => ({} as Data)
			break
	}

	const importedData = importType(data)

	errors = [...errors, ...validateData(importedData)]
	if (errors.length > 0) return { errors }

	const positionedData = position(importedData)

	return { data: positionedData }
}
