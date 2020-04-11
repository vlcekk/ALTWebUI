import React, { useCallback, useMemo } from 'react'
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
import { Drawer, makeStyles, Fab } from '@material-ui/core'
import { WebUITheme } from '../../interfaces/Theme'
import { evaluate } from '../../utils/algorithmUtils'

const { setOutputValues } = algorithmDataActions
const { setBuildNode } = algorithmCanvasActions
const {
	setEvaluatingDialogOpen,
	setError,
	updateGhostNode,
	setAlgorithmToolbarOpen,
} = algorithmToolbarActions

const useStyles = makeStyles<WebUITheme>((theme) => ({
	root: {
		width: '0px',
	},
	drawer: {
		width: theme.drawerWidth,
	},
	drawerPaper: {
		width: theme.drawerWidth,
	},
	fab: {
		position: 'absolute',
		bottom: theme.spacing(2),
		right: theme.spacing(2),
	},
}))

const AlgorithmToolbar = () => {
	const dispatch = useDispatch()
	const { algorithmService, algorithmData, toolbarOpen } = useSelector(
		(state: ReduxState) => ({
			algorithmService: state.service.algorithmsService,
			algorithmData: state.algorithmData.present,
			toolbarOpen: state.algorithmToolbar.toolbarOpen,
		})
	)

	const classes = useStyles()
	const drawerClassNames = useMemo(() => ({ paper: classes.drawerPaper }), [
		classes.drawerPaper,
	])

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
						height: 75,
					})
				)
				dispatch(setBuildNode(true))
				dispatch(setAlgorithmToolbarOpen(false))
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

	const handleEvaluate = useCallback(
		() => evaluate(dispatch, algorithmService, algorithmData),
		[dispatch, algorithmService, algorithmData]
	)

	return (
		<div className={classes.root}>
			<Drawer
				className={classes.drawer}
				classes={drawerClassNames}
				variant={'persistent'}
				open={toolbarOpen}
			>
				<button onClick={handleStringInputClick}>String input</button>
				<button onClick={handleAutomatonInputClick}>
					Automaton input
				</button>
				<button onClick={handleOutputButtonClick}>Output</button>
				<button onClick={handleAutomatonOutputClick}>
					Automaton Output
				</button>
				<button onClick={handleDotOutputClick}>Dot Output</button>
				<AlgorithmList />
			</Drawer>
			<Fab
				className={classes.fab}
				color="primary"
				variant="extended"
				onClick={handleEvaluate}
			>
				Evaluate
			</Fab>
			<StringInputDialog />
			<StatemakerDialog />
			<DotDialog />
			<EvaluatingDialog />
			<AlgorithmErrors />
		</div>
	)
}

export default AlgorithmToolbar
