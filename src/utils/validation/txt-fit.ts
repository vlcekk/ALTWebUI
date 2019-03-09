import { validateTypesName, validateStringArr } from '../validation'

function validate(data: string[][]) {
	let errors: string[] = []

	if (data.length === 0) {
		errors = [...errors, 'Missing data lines']
		return false
	}

	const id = data[0][0]
	if (id !== 'FA') {
		errors = [...errors, 'Data identifier type is not FA']
		return false
	}

	const transitionNames = data[0].slice(1)
	const transitionCount = transitionNames.length
	const states = data.slice(1)

	errors = [
		...errors,
		...validateTypesName(transitionNames),
		...validateStringArr('State')(states, transitionCount + 1)
	]

	return errors.length === 0
}

export default validate
