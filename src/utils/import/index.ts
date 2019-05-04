import Data from '../../interfaces/Data'
import FileVariant from '../../interfaces/FileVariant'
import { ImportFn } from '../../interfaces/Transformations'
import JSONBASIC from './json'
import JSONXSTATE from './json-xstate'
import TXT from './txt'
import TXTFIT from './txt-fit'

import validateData from '../validation/data'
import validateJSONBASIC from '../validation/json'
import validateJSONXSTATE from '../validation/json-xstate'
import validateTXT from '../validation/txt'
import validateTXTFIT from '../validation/txt-fit'

type VariantData = { variant?: FileVariant; errors: string[] }

const getVariant = (data: string, filetype: string): VariantData => {
	let variant: FileVariant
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
		return {
			errors: ['Imported file has wrong extension']
		}
	}

	return {
		variant,
		errors
	}
}

type ReturnType = { data?: Data; errors?: string[] }
export function loadData(data: string, filetype: string): ReturnType {
	let importType: ImportFn

	let variantData: VariantData
	try {
		variantData = getVariant(data, filetype)
	} catch {
		return {
			errors: ['Error while importing data']
		}
	}

	if (variantData.errors.length > 0) {
		return { errors: variantData.errors }
	}

	switch (variantData.variant) {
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

	const errors = [...variantData.errors, ...validateData(importedData)]
	if (errors.length > 0) return { errors }

	return { data: importedData }
}
