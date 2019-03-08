import uuid from 'uuid'

import Data, { StateMap, TransitionMap } from '../../interfaces/Data'

interface ExportData {
	initial: string[]
	final: string[]
	states: {
		[key: string]: {
			[key: string]: string
		}
	}
}

const hasProperties = (obj: Object, props: string[]) =>
	props.reduce((has, p) => has && obj.hasOwnProperty(p), true)

function validate(data: Object) {
	if (!hasProperties(data, ['initial', 'final', 'states'])) {
		console.log('Missing prop')
		return false
	}

	const keys = Object.keys(data)
	if (keys.length !== 3) {
		console.log('More keys')
		return false
	}

	if (
		(data as any).initial.reduce(
			(is: boolean, s: any) => !is && typeof s !== 'string',
			false
		)
	) {
		console.log('Wrong initial type')
		return false
	}

	if (
		(data as any).final.reduce(
			(is: boolean, s: any) => !is && typeof s !== 'string',
			false
		)
	) {
		console.log('Wrong final type')
		return false
	}

	if (
		Object.keys((data as any).states).reduce(
			(is: boolean, s: any) => !is && typeof s !== 'string',
			false
		)
	) {
		console.log('Wrong state key type')
		return false
	}

	if (
		Object.values((data as any).states).reduce(
			(is: boolean, s: any) =>
				!is &&
				typeof s !== 'object' &&
				!Object.keys(s).reduce(
					(is: boolean, s: any) => !is && typeof s !== 'string',
					false
				) &&
				!Object.values(s).reduce(
					(is: boolean, s: any) => !is && typeof s !== 'object',
					false
				),
			false
		)
	) {
		console.log('Wrong state type')
		return false
	}

	return true
}

export default validate
