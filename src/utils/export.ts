import { saveAs } from 'file-saver'

import Data from '../interfaces/Data'
import Export from '../interfaces/Export'
import exportJSON from './export/json'

export type Variant = 'json' | 'json-x' | 'txt'

export function downloadData(data: Data, variant: Variant) {
	let exportType: Export
	switch (variant) {
		case 'json':
			exportType = exportJSON
			break
		case 'json-x':
			exportType = exportJSON
			break
		case 'txt':
			exportType = exportJSON
			break
		default:
			exportType = exportJSON
			break
	}

	const exportString = exportType.exportData(data)

	const exportBlob = new Blob([exportString], {
		type: 'text/json;charset=utf-8'
	})
	saveAs(exportBlob, 'output.json')
}
