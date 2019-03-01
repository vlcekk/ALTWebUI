import Data from '../interfaces/Data'
import Export from '../interfaces/Export'
import JSON from './export/json'
import JSONXSTATE from './export/json-xstate'
import TXT from './export/txt'
import TXTFIT from './export/txt-fit'

export type Variant = 'json' | 'json-xstate' | 'txt' | 'txt-fit'

export function loadData(data: File) {
	let exportType: Export

	const filename = data.name.split('.')
	if (filename.length !== 2 || !['json', 'txt'].includes(filename[1])) {
		return
	}

	const variant = filename[1]
	switch (variant) {
		case 'json':
			exportType = JSON
			break
		case 'json-xstate':
			exportType = JSONXSTATE
			break
		case 'txt':
			exportType = TXT
			break
		case 'txt-fit':
			exportType = TXTFIT
			break
		default:
			exportType = JSON
			break
	}

	let dataString: string

	const reader = new FileReader()
	reader.addEventListener('loadend', () => {
		dataString = reader.result as string
		console.log(dataString)
	})
	reader.readAsText(data, 'utf-8')
}
