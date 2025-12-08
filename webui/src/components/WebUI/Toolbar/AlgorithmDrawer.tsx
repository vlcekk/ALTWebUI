import React, { useMemo, useCallback } from 'react'
import {
	Drawer,
	makeStyles,
	Divider,
	Grid,
	Card,
	CardActionArea,
	CardContent,
	Typography,
} from '@material-ui/core'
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


import { AlgorithmGraph, algorithmGraphFromJSON, getFreeParamsFormatted, getOutNodes } from "interfaces/AlgorithmGraph"


const { setBuildNode } = algorithmCanvasActions
const { updateGhostNode, setAlgorithmToolbarOpen } = algorithmUIActions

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
		minHeight: "100%",
	},
}))

export const AlgorithmDrawer = () => {
	const dispatch = useDispatch()
	const classes = useStyles()

	const { toolbarOpen } = useSelector((state: ReduxState) => ({
		algorithmService: state.service.algorithmsService,
		toolbarOpen: state.algorithmUI.toolbarOpen,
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
			value?: AlgorithmNodeValue,
			outputParams?: AlgorithmParam[]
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
				[]
			),
		[handleButtonClick]
	)

	const handleOutputButtonClick = useCallback(
		() =>
			handleButtonClick('output', 'Output', '', [
				{ name: 'input', type: 'abstraction::UnspecifiedType' },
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

	const handleCustomFunction = useCallback(
		() =>
			handleButtonClick('customFunction', 'Custom Function', '', []),
		[handleButtonClick]
	)

	const handleMultiNodeClick = useCallback(
		() => {
			const subCanvasString = { "nodes": { "17447b1f-1454-494e-8a1e-0a63ca8caddd": { "id": "17447b1f-1454-494e-8a1e-0a63ca8caddd", "position": { "x": 564.6633333333333, "y": 516.4166666666666 }, "name": "string::generate::RandomStringFactory", "width": 215.9166717529297, "height": 64, "params": [{ "name": "size", "type": "long unsigned" }, { "name": "alphabet", "type": "ext::set<Universal type>" }], "templateParams": [], "resultType": "string::LinearString<Universal type>", "nodeType": "algorithm", "value": "", "overloads": [{ "docs": "Generates a random string of given size\n\n@param size the length of the generated string\n@param alphabet alphabet of the generated string\n@return random string", "params": [{ "name": "size", "type": "long unsigned" }, { "name": "alphabet", "type": "ext::set<Universal type>" }], "resultType": "string::LinearString<Universal type>" }], "docs": "Generates a random string of given size\n\n@param size the length of the generated string\n@param alphabet alphabet of the generated string\n@return random string" }, "25126929-ae81-4fdf-a89d-255e9a9235ab": { "id": "25126929-ae81-4fdf-a89d-255e9a9235ab", "position": { "x": 833.4300000000001, "y": 613.0066666666665 }, "name": "string::transform::StringReverse", "width": 144.98332977294922, "height": 64, "params": [{ "name": "arg", "type": "string::LinearString<Universal type>" }], "templateParams": [], "resultType": "string::LinearString<Universal type>", "nodeType": "algorithm", "value": "", "overloads": [{ "docs": "Implements the reverse of a string.\n\n@param arg the string to reverse\n@return string arg ^ R", "params": [{ "name": "arg", "type": "string::LinearString<Universal type>" }], "resultType": "string::LinearString<Universal type>" }], "docs": "Implements the reverse of a string.\n\n@param arg the string to reverse\n@return string arg ^ R" }, "894f40cd-48ff-482e-b0eb-98768dc26b89": { "id": "894f40cd-48ff-482e-b0eb-98768dc26b89", "position": { "x": 1148, "y": 324 }, "name": "Output", "width": 81.06666564941406, "height": 64, "params": [{ "name": "input", "type": "abstraction::UnspecifiedType" }], "templateParams": [], "resultType": "", "nodeType": "output" }, "41c256c8-4a4e-4a12-ae50-19f953b74f0b": { "id": "41c256c8-4a4e-4a12-ae50-19f953b74f0b", "position": { "x": 1094, "y": 613 }, "name": "Output", "width": 81.06666564941406, "height": 64, "params": [{ "name": "input", "type": "abstraction::UnspecifiedType" }], "templateParams": [], "resultType": "", "nodeType": "output" } }, "edges": { "8b8350d0-9bbf-441b-b8bd-8547f0db4981": { "id": "8b8350d0-9bbf-441b-b8bd-8547f0db4981", "startNodeId": "17447b1f-1454-494e-8a1e-0a63ca8caddd", "endNodeId": "25126929-ae81-4fdf-a89d-255e9a9235ab", "endParamIndex": 0 }, "b9766f47-694b-4854-8154-9c9142470841": { "id": "b9766f47-694b-4854-8154-9c9142470841", "startNodeId": "17447b1f-1454-494e-8a1e-0a63ca8caddd", "endNodeId": "894f40cd-48ff-482e-b0eb-98768dc26b89", "endParamIndex": 0 }, "a4a3bc8a-a132-4d82-afde-2d8ecc05970c": { "id": "a4a3bc8a-a132-4d82-afde-2d8ecc05970c", "startNodeId": "25126929-ae81-4fdf-a89d-255e9a9235ab", "endNodeId": "41c256c8-4a4e-4a12-ae50-19f953b74f0b", "endParamIndex": 0 } } }
			const subCanvas: AlgorithmGraph = algorithmGraphFromJSON(JSON.stringify(subCanvasString))
			const freeParams = getFreeParamsFormatted(subCanvas)
			const outNodes = getOutNodes(subCanvas)
			console.log(freeParams)

			handleButtonClick(
				"subCanvas",
				"Sub-canvas node",
				"",
				freeParams,
				subCanvas,
				outNodes
			)
		},
		[handleButtonClick]
	)

	const buttons = [{
		fields: [
			{ name: "Input node", desc: "Input a (primitive or complex) value for further processing", handler: handleInputClick },
			{ name: "Automaton Interactive Input", desc: "Draw a finite automaton in interactive application and use as input", handler: handleAutomatonInputClick },
		],
	}, {
		fields: [
			{ name: "Output node", desc: "Show output as a text, image, table, LaTeX, ...", handler: handleOutputButtonClick },
			{ name: "Automaton Interactive Output", desc: "Visualize finite automata in interactive application.", handler: handleAutomatonOutputClick },
		],
	}, {
		fields: [
			{ name: "Custom function", desc: "Create a custom reusable function node using aql syntax", handler: handleCustomFunction },
			{ name: "Multi Node", desc: "Placeholder node for testing", handler: handleMultiNodeClick }
		],
	}]

	return (
		<Drawer className={classes.drawer} classes={drawerClassNames} variant={'persistent'} open={toolbarOpen}>

			{buttons.map((category) => (
				<Grid container spacing={1} className={classes.gridRow}>
					{category.fields.map((field) => (
						<Grid item xs>
							<Card variant="outlined">
								<CardActionArea onClick={field.handler}>
									<CardContent className={classes.inputButtonCard}>
										<Typography variant="subtitle1">{field.name}</Typography>
										<Typography variant="caption" color="textSecondary">{field.desc}</Typography>
									</CardContent>
								</CardActionArea>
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
