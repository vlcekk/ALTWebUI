import React, { useCallback } from 'react'
import { useDispatch, useSelector, batch } from 'react-redux'

import AlgorithmList from './AlgorithmList'
import { algorithmDataActions } from '../../reducers/algorithmData'
import { algorithmCanvasActions } from '../../reducers/algorithmCanvas'
import StringInputDialog from './StringInputDialog'
import StatemakerDialog from './StatemakerDialog'
import { ReduxState } from '../../reducers'
import { automanAlibTypeMap } from '../../interfaces/AutomatonTypes'

const { updateGhostNode } = algorithmDataActions
const { setBuildNode } = algorithmCanvasActions

const AlgorithmToolbar = () => {
	const dispatch = useDispatch()
	const { algorithmService, algorithmData } = useSelector((state: ReduxState) => ({
		algorithmService: state.service.algorithmsService,
		algorithmData: state.algorithmData.present
	}))

	const handleStringInputClick = useCallback(
		() =>
			batch(() => {
				dispatch(
					updateGhostNode({
						nodeType: 'inputString',
						name: 'String',
						params: [],
						resultType: 'std::string',
						height: 50
					})
				)
				dispatch(setBuildNode(true))
			}),
		[dispatch]
	)

	const handleAutomatonInputClick = useCallback(
		() =>
			batch(() => {
				dispatch(
					updateGhostNode({
						nodeType: 'inputAutomaton',
						name: 'Automaton',
						params: [],
						resultType: automanAlibTypeMap['DFA'],
						height: 50
					})
				)
				dispatch(setBuildNode(true))
			}),
		[dispatch]
	)

	const handleOutputButtonClick = useCallback(
		() =>
			batch(() => {
				dispatch(
					updateGhostNode({
						nodeType: 'output',
						name: 'Output',
						params: [{ name: 'input', type: 'any' }],
						resultType: '',
						height: 50
					})
				)
				dispatch(setBuildNode(true))
			}),
		[dispatch]
	)

	const handle

	const handleEvaluate = useCallback(() => {
		algorithmService.evaluate(algorithmData)
	}, [algorithmService, algorithmData])
	
	return (
		<div>
			<button onClick={handleStringInputClick}>String input</button>
			<button onClick={handleAutomatonInputClick}>Automaton input</button>
			<button onClick={handleOutputButtonClick}>Output</button>
			<button onClick={}>Automaton Output</button>
			<button onClick={}>Dot Output</button>
			<button onClick={handleEvaluate}>Evaluate</button>
			<AlgorithmList />
			<StringInputDialog />
			<StatemakerDialog />
		</div>
	)
}

export default AlgorithmToolbar
