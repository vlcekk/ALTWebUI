import reducer, { initialState, Actions } from '../'

describe('reducer', () => {
	it('combines reducers', () => {
		reducer(initialState, Actions.toggleBuildState())
	})
})
