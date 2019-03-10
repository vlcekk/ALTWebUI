import { validateTypesName, validateStringArr } from '../validation'

function validate(data: string[][]) {
	let errors: string[] = []

	if (data.length === 0) {
		return [...errors, 'Missing data lines']
	}

	const id = data[0][0]
	if (id !== 'FA') {
		return [...errors, 'Data identifier type is not FA']
	}

	const transitionNames = data[0].slice(1)
	const transitionCount = transitionNames.length
	const states = data.slice(1)

	errors = [
		...errors,
		...validateTypesName(transitionNames),
		...validateStringArr('State')(states, transitionCount + 1)
	]

	return errors
}

export default validate
