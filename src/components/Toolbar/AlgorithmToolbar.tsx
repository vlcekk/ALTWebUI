import React, { useCallback } from 'react'
import { useDispatch, useSelector, batch } from 'react-redux'
import { Map } from 'immutable'
import AlgorithmList from './AlgorithmList'
import { algorithmDataActions } from '../../reducers/algorithmData'
import { algorithmCanvasActions } from '../../reducers/algorithmCanvas'
import StringInputDialog from './StringInputDialog'
import StatemakerDialog from './StatemakerDialog'
import { ReduxState } from '../../reducers'
import { automanAlibTypeMap } from '../../interfaces/AutomatonTypes'
import { NodeType } from '../../interfaces/AlgorithmNode'
import { AlibType, AlgorithmParam } from '../../interfaces/Algorithms'
import { automatonTypes } from '../../interfaces/AutomatonTypes'
import { DotDialog } from './DotDialog'
import { EvaluatingDialog } from './EvaluatingDialog'
import { algorithmToolbarActions } from '../../reducers/algorithmToolbar'
import { AlgorithmErrors } from './AlgorithmErrors'

const {  setOutputValues } = algorithmDataActions
const { setBuildNode } = algorithmCanvasActions
const { setEvaluatingDialogOpen, showError: setError, updateGhostNode } = algorithmToolbarActions

const AlgorithmToolbar = () => {
	const dispatch = useDispatch()
	const { algorithmService, algorithmData } = useSelector(
		(state: ReduxState) => ({
			algorithmService: state.service.algorithmsService,
			algorithmData: state.algorithmData.present,
		})
	)

	const handleButtonClick = useCallback(
		(
			nodeType: NodeType,
			name: string,
			resultType: AlibType,
			params: AlgorithmParam[]
		) =>
			batch(() => {
				dispatch(
					updateGhostNode({
						nodeType,
						name,
						params,
						resultType,
						height: 100,
					})
				)
				dispatch(setBuildNode(true))
			}),
		[dispatch]
	)

	const handleStringInputClick = useCallback(
		() =>
			handleButtonClick(
				'inputString',
				'String',
				'std::__cxx11::basic_string<char, std::char_traits<char>, std::allocator<char> >',
				[]
			),
		[handleButtonClick]
	)

	const handleAutomatonInputClick = useCallback(
		() =>
			handleButtonClick(
				'inputAutomaton',
				'Automaton',
				automanAlibTypeMap['DFA'],
				[]
			),
		[handleButtonClick]
	)

	const handleOutputButtonClick = useCallback(
		() =>
			handleButtonClick('output', 'Output', '', [
				{ name: 'input', type: 'any' },
			]),
		[handleButtonClick]
	)

	const handleAutomatonOutputClick = useCallback(
		() =>
			handleButtonClick('outputAutomaton', 'Automaton output', '', [
				{
					name: 'automaton',
					type: automatonTypes.reduce(
						(acc, type, index, arr) =>
							index === arr.length - 1
								? automanAlibTypeMap[type]
								: `${automanAlibTypeMap[type]} | ${acc}`,
						''
					),
				},
			]),
		[handleButtonClick]
	)

	const handleDotOutputClick = useCallback(
		() =>
			handleButtonClick('outputDot', 'Dot Output', '', [
				{
					name: 'input',
					type:
						'std::__cxx11::basic_string<char, std::char_traits<char>, std::allocator<char> >',
				},
			]),
		[handleButtonClick]
	)

	const handleEvaluate = useCallback(async () => {
		dispatch(setEvaluatingDialogOpen(true))
		let result: Map<string, string>

		try {
			result = await algorithmService.evaluate(algorithmData)
		} catch (e) {
			return dispatch(setError(e))
		}
		if (!result) return
		batch(() => {
			dispatch(setOutputValues(result))
			dispatch(setEvaluatingDialogOpen(false))
		})
	}, [dispatch, algorithmService, algorithmData])

	return (
		<div>
			<button onClick={handleStringInputClick}>String input</button>
			<button onClick={handleAutomatonInputClick}>Automaton input</button>
			<button onClick={handleOutputButtonClick}>Output</button>
			<button onClick={handleAutomatonOutputClick}>
				Automaton Output
			</button>
			<button onClick={handleDotOutputClick}>Dot Output</button>
			<button onClick={handleEvaluate}>Evaluate</button>
			<AlgorithmList />
			<StringInputDialog />
			<StatemakerDialog />
			<DotDialog />
			<EvaluatingDialog />
			<AlgorithmErrors />
		</div>
	)
}

export default AlgorithmToolbar
