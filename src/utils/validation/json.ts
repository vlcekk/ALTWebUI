import {
	hasProperties,
	unidentKeys,
	validateTypesName,
	validateTypesData,
	validateProp
} from '../validation'

function validate(data: any) {
	const keys = ['initial', 'final', 'states']
	const stateNames = Object.keys(data.states)
	const states = Object.values(data.states)
	const errors = [
		...hasProperties(keys)(data),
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

	return errors.length === 0
}

export default validate
