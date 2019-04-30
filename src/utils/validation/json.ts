import {
	hasProperties,
	unidentKeys,
	validateTypesName,
	validateTypesData,
	validateProp
} from '../validation'

function validate(data: any) {
	const keys = ['initial', 'final', 'states']
	let errors = [...hasProperties(keys)(data)]
	if (errors.length > 0) return errors

	const stateNames = Object.keys(data.states)
	const states = Object.values(data.states)
	errors = [
		...errors,
		...unidentKeys(keys)(data),
		...validateTypesName(data.initial).map(
			e => 'Initial state error: ' + e
		),
		...validateTypesName(data.final).map(e => 'Final state error: ' + e),
		...validateTypesName(stateNames).map(e => 'State name error: ' + e),
		...validateTypesData(states).map(e => 'State error: ' + e),
		...validateProp(states, Object.keys, validateTypesName).map(
			e => 'Transition name error: ' + e
		),
		...validateProp(states, Object.values, validateTypesName).map(
			e => 'Transition error: ' + e
		)
	]

	return errors
}

export default validate
