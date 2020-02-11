import CanvasReducerFactory, { initialState, ActionsFactory, State } from '../canvas'

describe('canvas reducer', () => {
	it('sets cursor', () => {
		expect(
			CanvasReducerFactory(initialState, ActionsFactory.setCursor({ x: 10, y: 10 }))
		).toEqual({
			...initialState,
			cursor: { x: 10, y: 10 }
		} as State)
	})

	it('sets offset', () => {
		expect(
			CanvasReducerFactory(initialState, ActionsFactory.setOffset({ x: 10, y: 10 }))
		).toEqual({
			...initialState,
			offset: { x: 10, y: 10 }
		} as State)
	})

	it('sets cursor mode', () => {
		expect(CanvasReducerFactory(initialState, ActionsFactory.setCursorMode('select'))).toEqual({
			...initialState,
			cursorMode: 'select'
		} as State)
	})

	it('sets positioning state', () => {
		expect(CanvasReducerFactory(initialState, ActionsFactory.setPositioningState('x'))).toEqual(
			{
				...initialState,
				positioningState: 'x'
			} as State
		)
	})

	it('correctly zooms', () => {
		expect(
			CanvasReducerFactory(initialState, ActionsFactory.zoom(0.1, { x: 100, y: 100 }))
		).toEqual({
			...initialState,
			scale: 1.1,
			offset: { x: -10, y: -10 }
		} as State)
	})

	it('correctly zooms to center', () => {
		expect(CanvasReducerFactory(initialState, ActionsFactory.zoom(0.1))).toEqual({
			...initialState,
			scale: 1.1,
			offset: { x: 0, y: 0 }
		} as State)
	})

	it("doesn't zoom over 3", () => {
		expect(
			CanvasReducerFactory(initialState, ActionsFactory.zoom(2.1, { x: 100, y: 100 }))
		).toEqual(initialState)
	})

	it("doesn't zoom under 0.15", () => {
		expect(
			CanvasReducerFactory(initialState, ActionsFactory.zoom(-0.86, { x: 100, y: 100 }))
		).toEqual(initialState)
	})

	it('correctly deselects', () => {
		expect(CanvasReducerFactory(initialState, ActionsFactory.deselect())).toEqual({
			...initialState,
			selectedState: '',
			selectedTransition: '',
			ghostTransition: {
				...initialState.ghostTransition,
				startState: '',
				endState: ''
			}
		} as State)
	})

	it('correctly updates ghost state', () => {
		expect(
			CanvasReducerFactory(initialState, ActionsFactory.updateGhostState({ size: 25 }))
		).toEqual({
			...initialState,
			ghostState: {
				...initialState.ghostState,
				size: 25
			}
		} as State)
	})

	it('correctly updates ghost transition', () => {
		expect(
			CanvasReducerFactory(
				initialState,
				ActionsFactory.updateGhostTransition({ startState: 'x' })
			)
		).toEqual({
			...initialState,
			ghostTransition: {
				...initialState.ghostTransition,
				startState: 'x'
			}
		} as State)
	})

	it('correctly selects state', () => {
		expect(CanvasReducerFactory(initialState, ActionsFactory.selectState('x'))).toEqual({
			...initialState,
			selectedState: 'x'
		} as State)
	})

	it('correctly deselects state', () => {
		expect(
			CanvasReducerFactory(
				{
					...initialState,
					selectedState: 'x'
				},
				ActionsFactory.selectState('x')
			)
		).toEqual({
			...initialState,
			selectedState: ''
		} as State)
	})

	it('correctly selects transition', () => {
		expect(CanvasReducerFactory(initialState, ActionsFactory.selectTransition('x'))).toEqual({
			...initialState,
			selectedTransition: 'x'
		} as State)
	})

	it('correctly deselects transition', () => {
		expect(
			CanvasReducerFactory(
				{
					...initialState,
					selectedTransition: 'x'
				},
				ActionsFactory.selectTransition('x')
			)
		).toEqual({
			...initialState,
			selectedTransition: ''
		} as State)
	})

	it('correctly increases state id', () => {
		expect(CanvasReducerFactory(initialState, ActionsFactory.incrementStateNameId())).toEqual({
			...initialState,
			stateNameId: 2
		} as State)
	})

	it('correctly increases transition id', () => {
		expect(CanvasReducerFactory(initialState, ActionsFactory.incrementTransitionNameId())).toEqual({
			...initialState,
			transitionNameId: 2
		} as State)
	})
})
