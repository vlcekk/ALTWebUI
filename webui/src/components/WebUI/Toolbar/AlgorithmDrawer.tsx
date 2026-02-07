import React, { useMemo, useCallback, useEffect } from 'react'
import {
	Drawer,
	makeStyles,
	Divider,
	Grid,
	Card,
	CardActionArea,
	CardContent,
	Typography,
	IconButton,
} from '@material-ui/core'
import { Delete as DeleteIcon } from '@material-ui/icons';
import { WebUITheme } from '../../../interfaces/Theme'
import {
	automatonTypes,
	automanAlibTypeMap,
} from '../../../interfaces/AutomatonTypes'
import { batch, useDispatch, useSelector } from 'react-redux'
import AlgorithmList from './AlgorithmList/AlgorithmList'
import { algorithmCanvasActions } from '../../../reducers/algorithmCanvas'
import { algorithmUIActions } from '../../../reducers/algorithmUI'
import { ReduxState } from '../../../reducers'
import { AlgorithmNodeType, AlgorithmNodeValue } from '../../../interfaces/AlgorithmNode'
import { AlibType, AlgorithmParam } from '../../../interfaces/Algorithms'
import { subCanvasesActions } from '../../../reducers/subCanvases'

import { AlgorithmGraph, getFreeParamsFormatted, getOutNodes } from "interfaces/AlgorithmGraph"
import SubCanvasItem from 'interfaces/SubCanvasItem'

const { setBuildNode } = algorithmCanvasActions
const { updateGhostNode, setAlgorithmToolbarOpen } = algorithmUIActions
const { removeSubCanvas } = subCanvasesActions

const useStyles = makeStyles<WebUITheme>((theme) => ({
	drawer: {
		width: theme.drawerWidth,
	},
	drawerPaper: {
		width: theme.drawerWidth,
	},
	gridRow: {
		padding: ".3em",
		width: theme.drawerWidth,
	},
	inputButtonCard: {
		display: "flex",
		justifyContent: "space-between",
		flexDirection: "row",
	},
	inputButtonCardContent: {
		minHeight: "100%",
		wordBreak: "break-word"
	},
	gridElement: {
		minWidth: "50%",
	}
}))

export const AlgorithmDrawer = () => {
	const dispatch = useDispatch()
	const classes = useStyles()

	const { toolbarOpen, subCanvases } = useSelector((state: ReduxState) => ({
		algorithmService: state.service.algorithmsService,
		toolbarOpen: state.algorithmUI.toolbarOpen,
		subCanvases: state.subCanvases
	}))

	const drawerClassNames = useMemo(() => ({ paper: classes.drawerPaper }), [
		classes.drawerPaper,
	])

	const handleButtonClick = useCallback(
		(
			nodeType: AlgorithmNodeType,
			name: string,
			resultType: AlibType,
			params: AlgorithmParam[],
			outputParams: AlgorithmParam[],
			value?: AlgorithmNodeValue,

		) =>
			batch(() => {
				dispatch(
					updateGhostNode({
						nodeType,
						name,
						params,
						resultType,
						height: 75,
						value,
						templateParams: [],
						outputParams
					})
				)
				dispatch(setBuildNode(true))
				dispatch(setAlgorithmToolbarOpen(false))
			}),
		[dispatch]
	)

	const handleInputClick = useCallback(
		() =>
			handleButtonClick(
				'inputStringAutomaton',
				'Automaton',
				automanAlibTypeMap['DFA'],
				[],
				[],
				''
			),
		[handleButtonClick]
	)

	const handleAutomatonInputClick = useCallback(
		() =>
			handleButtonClick(
				'inputAutomaton',
				'Automaton',
				automanAlibTypeMap['DFA'],
				[],
				[]
			),
		[handleButtonClick]
	)

	const handleOutputButtonClick = useCallback(
		() =>
			handleButtonClick('output', 'Output', '', [
				{ name: 'input', type: 'abstraction::UnspecifiedType' },
			], []),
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
			], []),
		[handleButtonClick]
	)

	const handleCustomFunction = useCallback(
		() =>
			handleButtonClick('customFunction', 'Custom Function', '', [], []),
		[handleButtonClick]
	)

	const createSubCanvasHandler = useCallback(
		(subCanvasItem: SubCanvasItem) => {
			return () => {
				const subCanvas: AlgorithmGraph = subCanvasItem.graph
				const freeParams = getFreeParamsFormatted(subCanvas)
				const outNodes = getOutNodes(subCanvas)

				handleButtonClick(
					"subCanvas",
					subCanvasItem.name,
					"",
					freeParams,
					outNodes,
					subCanvas,
				)
			}
		},
		[handleButtonClick]
	)

	interface ButtonField {
		type: string
		name: string
		desc: string
		handler: () => void
		delete?: () => void
	}

	interface ButtonCategory {
		fields: ButtonField[]
	}

	const subCanvasHandlers = useMemo<ButtonField[]>(
		() => subCanvases.map((item, index) => ({
			type: "subCanvas",
			name: item.name,
			desc: item.desc,
			handler: createSubCanvasHandler(item),
			delete: () => {
				dispatch(removeSubCanvas(index))
			}
		})),
		[subCanvases, createSubCanvasHandler, dispatch, removeSubCanvas]
	)

	const buttons: ButtonCategory[] = [{
		fields: [
			{ type: "input", name: "Input node", desc: "Input a (primitive or complex) value for further processing", handler: handleInputClick },
			{ type: "input", name: "Automaton Interactive Input", desc: "Draw a finite automaton in interactive application and use as input", handler: handleAutomatonInputClick },
		],
	}, {
		fields: [
			{ type: "output", name: "Output node", desc: "Show output as a text, image, table, LaTeX, ...", handler: handleOutputButtonClick },
			{ type: "output", name: "Automaton Interactive Output", desc: "Visualize finite automata in interactive application.", handler: handleAutomatonOutputClick },
		],
	}, {
		fields: [
			{ type: "customFunction", name: "Custom function", desc: "Create a custom reusable function node using aql syntax", handler: handleCustomFunction },
		],
	}, {
		fields: subCanvasHandlers,
	}]

	return (
		<Drawer className={classes.drawer} classes={drawerClassNames} variant={'persistent'} open={toolbarOpen}>

			{buttons.map((category) => (
				<Grid container spacing={1} className={classes.gridRow}>
					{category.fields.map((field) => (
						<Grid item xs className={classes.gridElement}>
							<Card variant="outlined" className={classes.inputButtonCard}>
								<CardActionArea onClick={field.handler}>
									<CardContent className={classes.inputButtonCardContent}>
										<Typography variant="subtitle1">{field.name}</Typography>
										<Typography variant="caption" color="textSecondary">{field.desc}</Typography>
									</CardContent>
								</CardActionArea>
								{field.type === "subCanvas" && (
									<IconButton style={{ borderRadius: 0 }} onClick={field.delete}>
										<DeleteIcon />
									</IconButton>
								)}
							</Card>
						</Grid>
					))}
				</Grid>
			))}

			<Divider />
			<AlgorithmList />
		</Drawer>
	)
}
