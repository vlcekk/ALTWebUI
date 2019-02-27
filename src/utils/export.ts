import { saveAs } from 'file-saver'

import Data from '../interfaces/Data'
import { exportData } from './export/json'

export function downloadData(data: Data) {
	const exportString = exportData(data)
	const exportBlob = new Blob([exportString], {
		type: 'text/json;charset=utf-8'
	})
	saveAs(exportBlob, 'output.json')
}
