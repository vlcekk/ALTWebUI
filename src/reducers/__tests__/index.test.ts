import reducer, { initialAlgorithmState, Actions } from '../'

describe('reducer', () => {
	it('combines reducers', () => {
		reducer(initialAlgorithmState, Actions.toggleBuildState())
	})
})
