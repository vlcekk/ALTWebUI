import validate from '../json-xstate'

const data: any = {
	id: 'machine',
	initial: 'a',
	states: [
		{
			a: {},
			b: {
				on: { '1': 'a' }
			},
			d: {
				on: { '1': 'a' },
				off: {}
			},
			c: {
				'1': {}
			},
			x: 'k'
		}
	],
	test: {}
}

test('expect error with file wrong props', () => {
	expect(validate({})).toEqual([
		'Missing property: id',
		'Missing property: initial',
		'Missing property: states'
	])
})

test('expect error with wrong id and initial type', () => {
	expect(validate({ id: 1, initial: [], states: {} })).toEqual([
		'Id name error: 1 is not string',
		'Initial state name error:  is not string'
	])
})

test('expect get correct errors', () => {
	expect(validate(data)).toEqual([
		'Unidentified key: test',
		'State error: Missing property: on',
		'State error: Unidentified key: a',
		'State error: Unidentified key: b',
		'State error: Unidentified key: d',
		'State error: Unidentified key: c',
		'State error: Unidentified key: x',
		'Transitions error: k is not object',
		'Transition error: [object Object] is not string or number',
		'Transition error: [object Object] is not string or number',
		'Transition error: [object Object] is not string or number',
		'Transition error: [object Object] is not string or number'
	])
})
