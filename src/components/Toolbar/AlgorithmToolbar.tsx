import React, { useCallback } from 'react'
import { useDispatch, batch } from 'react-redux'

import AlgorithmList from './AlgorithmList'
import { algorithmDataActions } from '../../reducers/algorithmData'
import { algorithmCanvasActions } from '../../reducers/algorithmCanvas'
import StringInputDialog from './StringInputDialog'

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
						value: '',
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
						name: '',
						value: '',
						params: [],
						resultType: 'std::string',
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
			<button>Automaton input</button>
			<AlgorithmList />
			<StringInputDialog />
		</div>
	)
}

export default AlgorithmToolbar
