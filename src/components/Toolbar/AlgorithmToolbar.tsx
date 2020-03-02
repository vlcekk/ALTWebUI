import React, { useCallback } from 'react'
import { useDispatch, batch } from 'react-redux'

import AlgorithmList from './AlgorithmList'
import { algorithmDataActions } from '../../reducers/algorithmData'
import { algorithmCanvasActions } from '../../reducers/algorithmCanvas'
import StringInputDialog from './StringInputDialog'
import StatemakerDialog from './StatemakerDialog'

const { updateGhostNode } = algorithmDataActions
const { setBuildNode } = algorithmCanvasActions

const AlgorithmToolbar = () => {
	const dispatch = useDispatch()

	const handleStringInputClick = useCallback(
		() =>
			batch(() => {
				dispatch(
					updateGhostNode({
						nodeType: 'input',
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
						nodeType: 'input',
						name: 'Automaton',
						params: [],
						resultType: 'Automaton placeholder',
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

	return (
		<div>
			<button onClick={handleStringInputClick}>String input</button>
			<button onClick={handleAutomatonInputClick}>Automaton input</button>
			<button onClick={handleOutputButtonClick}>Output</button>
			<AlgorithmList />
			<StringInputDialog />
			<StatemakerDialog />
		</div>
	)
}

export default AlgorithmToolbar
