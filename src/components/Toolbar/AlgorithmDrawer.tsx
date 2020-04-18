import React, { useMemo, useCallback, useEffect, useState } from 'react'
import {
	Drawer,
	makeStyles,
	List,
	ListItem,
	ListItemText,
	Divider,
} from '@material-ui/core'
import { Map } from 'immutable'
import { WebUITheme } from '../../interfaces/Theme'
import {
	automatonTypes,
	automanAlibTypeMap,
} from '../../interfaces/AutomatonTypes'
import { batch, useDispatch, useSelector } from 'react-redux'
import AlgorithmList from './AlgorithmList/AlgorithmList'
import { algorithmCanvasActions } from '../../reducers/algorithmCanvas'
import { algorithmToolbarActions } from '../../reducers/algorithmToolbar'
import { ReduxState } from '../../reducers'
import { NodeType } from '../../interfaces/AlgorithmNode'
import { AlibType, AlgorithmParam } from '../../interfaces/Algorithms'
import { categorizeAlgorithms, AlgorithmCategory } from '../../interfaces/AlgorithmCategory'

const { setBuildNode } = algorithmCanvasActions
const { updateGhostNode, setAlgorithmToolbarOpen } = algorithmToolbarActions

const useStyles = makeStyles<WebUITheme>((theme) => ({
	drawer: {
		width: theme.drawerWidth,
	},
	drawerPaper: {
		width: theme.drawerWidth,
	},
}))

export const AlgorithmDrawer = () => {
	const dispatch = useDispatch()
	const classes = useStyles()

	const { toolbarOpen, algorithmService } = useSelector((state: ReduxState) => ({
		algorithmService: state.service.algorithmsService,
		toolbarOpen: state.algorithmToolbar.toolbarOpen,
	}))

	const [algorithms, setAlgorithms] = useState<Map<string, AlgorithmCategory>>(Map());

	useEffect(() => {
		algorithmService.fetchAlgorithms().then((newAlgorithms) => {
			setAlgorithms(categorizeAlgorithms(newAlgorithms))
		})
	}, [algorithmService])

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

	return (
		<Drawer
			className={classes.drawer}
			classes={drawerClassNames}
			variant={'persistent'}
      open={toolbarOpen}
		>
			<List>
				<ListItem button onClick={handleStringInputClick}>
					<ListItemText>String input</ListItemText>
				</ListItem>
				<ListItem button onClick={handleAutomatonInputClick}>
					<ListItemText>Automaton input</ListItemText>
				</ListItem>
			</List>
			<Divider />
			<List>
				<ListItem button onClick={handleOutputButtonClick}>
					<ListItemText>Output</ListItemText>
				</ListItem>
				<ListItem button onClick={handleAutomatonOutputClick}>
					<ListItemText>Automaton Output</ListItemText>
				</ListItem>
				<ListItem button onClick={handleDotOutputClick}>
					<ListItemText>Dot Output</ListItemText>
				</ListItem>
			</List>
      <Divider />
			<AlgorithmList algorithms={algorithms} />
		</Drawer>
	)
}
