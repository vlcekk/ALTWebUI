import { saveAs } from 'file-saver'

import Data from '../interfaces/Data'
import Export from '../interfaces/Export'
import JSON from './export/json'
import JSONXSTATE from './export/json-xstate'
import TXT from './export/txt'
import TXTFIT from './export/txt-fit'

export type Variant = 'json' | 'json-xstate' | 'txt' | 'txt-fit'

export function downloadData(data: Data, variant: Variant) {
	let exportType: Export
	let metaType: 'application/json' | 'text/plain'
	let fileType: 'json' | 'txt'
	switch (variant) {
		case 'json':
			exportType = JSON
			metaType = 'application/json'
			fileType = 'json'
			break
		case 'json-xstate':
			exportType = JSONXSTATE
			metaType = 'application/json'
			fileType = 'json'
			break
		case 'txt':
			exportType = TXT
			metaType = 'text/plain'
			fileType = 'txt'
			break
		case 'txt-fit':
			exportType = TXTFIT
			metaType = 'text/plain'
			fileType = 'txt'
			break
		default:
			exportType = JSON
			metaType = 'application/json'
			fileType = 'json'
			break
	}

	const exportString = exportType.exportData(data)

	const exportBlob = new Blob([exportString], {
		type: metaType + ';charset=utf-8'
	})
	saveAs(exportBlob, 'output.' + fileType)
}
