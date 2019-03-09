import {
	hasProperties,
	unidentKeys,
	validateType,
	validateTypesName,
	validateTypesData,
	validateProp
} from '../validation'

interface ExportData {
	id: string
	initial: string
	states: {
		[key: string]: {
			on: { [key: string]: string }
		}
	}
}

function validate(data: any) {
	const keys = ['id', 'initial', 'states']
	const stateNames = Object.keys(data.states)
	const states = Object.values(data.states)
	const errors = [
		...hasProperties(keys)(data),
		...unidentKeys(keys)(data),
		...validateType(data.id, ['string']).map(e => 'Id name error: ' + e),
		...validateType(data.initial, ['string']).map(
			e => 'Initial state name error: ' + e
		),
		...validateTypesName(stateNames).map(e => 'State name error: ' + e),
		...validateTypesData(states).map(e => 'State error: ' + e),
		...validateProp(states, v => v, hasProperties(['on'])).map(
			e => 'State error: ' + e
		),
		...validateProp(states, v => v, unidentKeys(['on'])).map(
			e => 'State error: ' + e
		),
		...validateProp(states, Object.values, validateTypesData).map(
			e => 'Transitions error: ' + e
		),
		...validateProp(
			states,
			prop =>
				Object.values(prop).reduce(
					(acc, v) => [...acc, ...Object.keys(v)],
					[]
				),
			validateTypesName
		).map(e => 'Transition name error: ' + e),
		...validateProp(
			states,
			prop =>
				Object.values(prop).reduce(
					(acc, v) => [...acc, ...Object.values(v)],
					[]
				),
			validateTypesName
		).map(e => 'Transition error: ' + e)
	]

	return errors.length === 0
}

export default validate
