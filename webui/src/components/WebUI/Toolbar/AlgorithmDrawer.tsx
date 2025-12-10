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
import SubCanvasItem from 'interfaces/SubCanvasItem'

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

	const subCanvases: SubCanvasItem[] = [
		{
			name: "String manipulation",
			desc: "random string shinanigans",
			graph: algorithmGraphFromJSON(JSON.stringify({ "nodes": { "17447b1f-1454-494e-8a1e-0a63ca8caddd": { "id": "17447b1f-1454-494e-8a1e-0a63ca8caddd", "position": { "x": 564.6633333333333, "y": 516.4166666666666 }, "name": "string::generate::RandomStringFactory", "width": 215.9166717529297, "height": 64, "params": [{ "name": "size", "type": "long unsigned" }, { "name": "alphabet", "type": "ext::set<Universal type>" }], "templateParams": [], "resultType": "string::LinearString<Universal type>", "nodeType": "algorithm", "value": "", "overloads": [{ "docs": "Generates a random string of given size\n\n@param size the length of the generated string\n@param alphabet alphabet of the generated string\n@return random string", "params": [{ "name": "size", "type": "long unsigned" }, { "name": "alphabet", "type": "ext::set<Universal type>" }], "resultType": "string::LinearString<Universal type>" }], "docs": "Generates a random string of given size\n\n@param size the length of the generated string\n@param alphabet alphabet of the generated string\n@return random string" }, "25126929-ae81-4fdf-a89d-255e9a9235ab": { "id": "25126929-ae81-4fdf-a89d-255e9a9235ab", "position": { "x": 833.4300000000001, "y": 613.0066666666665 }, "name": "string::transform::StringReverse", "width": 144.98332977294922, "height": 64, "params": [{ "name": "arg", "type": "string::LinearString<Universal type>" }], "templateParams": [], "resultType": "string::LinearString<Universal type>", "nodeType": "algorithm", "value": "", "overloads": [{ "docs": "Implements the reverse of a string.\n\n@param arg the string to reverse\n@return string arg ^ R", "params": [{ "name": "arg", "type": "string::LinearString<Universal type>" }], "resultType": "string::LinearString<Universal type>" }], "docs": "Implements the reverse of a string.\n\n@param arg the string to reverse\n@return string arg ^ R" }, "894f40cd-48ff-482e-b0eb-98768dc26b89": { "id": "894f40cd-48ff-482e-b0eb-98768dc26b89", "position": { "x": 1148, "y": 324 }, "name": "Output", "width": 81.06666564941406, "height": 64, "params": [{ "name": "input", "type": "abstraction::UnspecifiedType" }], "templateParams": [], "resultType": "", "nodeType": "output" }, "41c256c8-4a4e-4a12-ae50-19f953b74f0b": { "id": "41c256c8-4a4e-4a12-ae50-19f953b74f0b", "position": { "x": 1166, "y": 611 }, "name": "Output", "width": 81.06666564941406, "height": 64, "params": [{ "name": "input", "type": "abstraction::UnspecifiedType" }], "templateParams": [], "resultType": "", "nodeType": "output" }, "549e0e15-acd2-4a99-a03a-57531cdc514d": { "id": "549e0e15-acd2-4a99-a03a-57531cdc514d", "position": { "x": 993, "y": 163 }, "name": "string::transform::StringConcatenate", "width": 187.96665954589844, "height": 64, "params": [{ "name": "first", "type": "string::LinearString<Universal type>" }, { "name": "second", "type": "string::LinearString<Universal type>" }], "templateParams": [], "resultType": "string::LinearString<Universal type>", "nodeType": "algorithm", "overloads": [{ "docs": "Implements concatenation of two strings.\n\n@param first the first string to concatenate\n@param second the second string to concatenate\n@return string first . second", "params": [{ "name": "first", "type": "string::LinearString<Universal type>" }, { "name": "second", "type": "string::LinearString<Universal type>" }], "resultType": "string::LinearString<Universal type>" }], "docs": "Implements concatenation of two strings.\n\n@param first the first string to concatenate\n@param second the second string to concatenate\n@return string first . second" }, "96b5a850-19a2-4bca-99db-c7a4acaaf4b8": { "id": "96b5a850-19a2-4bca-99db-c7a4acaaf4b8", "position": { "x": 1227, "y": 159 }, "name": "Output", "width": 81.06666564941406, "height": 64, "params": [{ "name": "input", "type": "abstraction::UnspecifiedType" }], "templateParams": [], "resultType": "", "nodeType": "output", "overloads": [{ "docs": "Implements concatenation of two strings.\n\n@param first the first string to concatenate\n@param second the second string to concatenate\n@return string first . second", "params": [{ "name": "first", "type": "string::LinearString<Universal type>" }, { "name": "second", "type": "string::LinearString<Universal type>" }], "resultType": "string::LinearString<Universal type>" }], "docs": "Implements concatenation of two strings.\n\n@param first the first string to concatenate\n@param second the second string to concatenate\n@return string first . second" } }, "edges": { "8b8350d0-9bbf-441b-b8bd-8547f0db4981": { "id": "8b8350d0-9bbf-441b-b8bd-8547f0db4981", "startNodeId": "17447b1f-1454-494e-8a1e-0a63ca8caddd", "endNodeId": "25126929-ae81-4fdf-a89d-255e9a9235ab", "endParamIndex": 0 }, "b9766f47-694b-4854-8154-9c9142470841": { "id": "b9766f47-694b-4854-8154-9c9142470841", "startNodeId": "17447b1f-1454-494e-8a1e-0a63ca8caddd", "endNodeId": "894f40cd-48ff-482e-b0eb-98768dc26b89", "endParamIndex": 0 }, "a4a3bc8a-a132-4d82-afde-2d8ecc05970c": { "id": "a4a3bc8a-a132-4d82-afde-2d8ecc05970c", "startNodeId": "25126929-ae81-4fdf-a89d-255e9a9235ab", "endNodeId": "41c256c8-4a4e-4a12-ae50-19f953b74f0b", "endParamIndex": 0 }, "1e0c450e-dd34-4a83-a938-68a6c8940968": { "id": "1e0c450e-dd34-4a83-a938-68a6c8940968", "startNodeId": "17447b1f-1454-494e-8a1e-0a63ca8caddd", "endNodeId": "549e0e15-acd2-4a99-a03a-57531cdc514d", "endParamIndex": 0 }, "f064e1e0-a10b-42b6-92fb-c805bbae4bca": { "id": "f064e1e0-a10b-42b6-92fb-c805bbae4bca", "startNodeId": "25126929-ae81-4fdf-a89d-255e9a9235ab", "endNodeId": "549e0e15-acd2-4a99-a03a-57531cdc514d", "endParamIndex": 1 }, "800f92a3-3cea-4bec-9a28-c7ea26e6152e": { "id": "800f92a3-3cea-4bec-9a28-c7ea26e6152e", "startNodeId": "549e0e15-acd2-4a99-a03a-57531cdc514d", "endNodeId": "96b5a850-19a2-4bca-99db-c7a4acaaf4b8", "endParamIndex": 0 } } }))
		},
		{
			name: "Number manipulation",
			desc: "random number shinanigans",
			graph: algorithmGraphFromJSON(JSON.stringify({ "nodes": { "cde7910a-b875-466d-b6cd-d7b648a68842": { "id": "cde7910a-b875-466d-b6cd-d7b648a68842", "position": { "x": 544, "y": 237 }, "name": "generate::RandomFactory", "width": 162.64999389648438, "height": 84, "params": [], "templateParams": ["int"], "resultType": "int", "nodeType": "algorithm", "overloads": [{ "params": [], "resultType": "int" }] }, "7b814a0f-4532-4d1d-9367-919e99caf918": { "id": "7b814a0f-4532-4d1d-9367-919e99caf918", "position": { "x": 532, "y": 380 }, "name": "generate::RandomFactory", "width": 162.64999389648438, "height": 84, "params": [], "templateParams": ["int"], "resultType": "int", "nodeType": "algorithm", "overloads": [{ "params": [], "resultType": "int" }] }, "c4ff20e4-f5b2-49c7-a78b-7e4cc5de2945": { "id": "c4ff20e4-f5b2-49c7-a78b-7e4cc5de2945", "position": { "x": 957, "y": 506 }, "name": "generate::RandomFactory", "width": 162.64999389648438, "height": 84, "params": [{ "name": "arg0", "type": "int" }, { "name": "arg1", "type": "int" }], "templateParams": ["int"], "resultType": "int", "nodeType": "algorithm", "overloads": [{ "params": [{ "name": "arg0", "type": "int" }, { "name": "arg1", "type": "int" }], "resultType": "int" }] }, "5d89f162-52e0-4f41-904a-da4a196ab05b": { "id": "5d89f162-52e0-4f41-904a-da4a196ab05b", "position": { "x": 1285, "y": 203 }, "name": "Output", "width": 81.06666564941406, "height": 64, "params": [{ "name": "input", "type": "abstraction::UnspecifiedType" }], "templateParams": [], "resultType": "", "nodeType": "output", "overloads": [{ "params": [{ "name": "arg0", "type": "int" }, { "name": "arg1", "type": "int" }], "resultType": "int" }] }, "e2b97cfb-869c-46ac-8e39-ea8de0b182a9": { "id": "e2b97cfb-869c-46ac-8e39-ea8de0b182a9", "position": { "x": 1354, "y": 355 }, "name": "Output", "width": 81.06666564941406, "height": 64, "params": [{ "name": "input", "type": "abstraction::UnspecifiedType" }], "templateParams": [], "resultType": "", "nodeType": "output", "overloads": [{ "params": [{ "name": "arg0", "type": "int" }, { "name": "arg1", "type": "int" }], "resultType": "int" }] }, "e1b11dc8-7e9b-4254-aa73-48beeb92184d": { "id": "e1b11dc8-7e9b-4254-aa73-48beeb92184d", "position": { "x": 1327, "y": 520 }, "name": "Output", "width": 81.06666564941406, "height": 64, "params": [{ "name": "input", "type": "abstraction::UnspecifiedType" }], "templateParams": [], "resultType": "", "nodeType": "output", "overloads": [{ "params": [{ "name": "arg0", "type": "int" }, { "name": "arg1", "type": "int" }], "resultType": "int" }] } }, "edges": { "952f72ca-ff88-4d5e-a1ef-4838af946dce": { "id": "952f72ca-ff88-4d5e-a1ef-4838af946dce", "startNodeId": "cde7910a-b875-466d-b6cd-d7b648a68842", "endNodeId": "c4ff20e4-f5b2-49c7-a78b-7e4cc5de2945", "endParamIndex": 0 }, "4c867eb4-5fb0-401c-ac5a-39473cb919ce": { "id": "4c867eb4-5fb0-401c-ac5a-39473cb919ce", "startNodeId": "7b814a0f-4532-4d1d-9367-919e99caf918", "endNodeId": "c4ff20e4-f5b2-49c7-a78b-7e4cc5de2945", "endParamIndex": 1 }, "81fd753d-f396-450b-9531-448a53958a62": { "id": "81fd753d-f396-450b-9531-448a53958a62", "startNodeId": "cde7910a-b875-466d-b6cd-d7b648a68842", "endNodeId": "5d89f162-52e0-4f41-904a-da4a196ab05b", "endParamIndex": 0 }, "0ce62b4f-6b24-4284-a86a-b919fffc82d9": { "id": "0ce62b4f-6b24-4284-a86a-b919fffc82d9", "startNodeId": "7b814a0f-4532-4d1d-9367-919e99caf918", "endNodeId": "e2b97cfb-869c-46ac-8e39-ea8de0b182a9", "endParamIndex": 0 }, "5f462935-8351-44b3-8ddd-93c108bbc872": { "id": "5f462935-8351-44b3-8ddd-93c108bbc872", "startNodeId": "c4ff20e4-f5b2-49c7-a78b-7e4cc5de2945", "endNodeId": "e1b11dc8-7e9b-4254-aa73-48beeb92184d", "endParamIndex": 0 } } }))
		},
		{
			name: "Number manipulation",
			desc: "random number shinanigans",
			graph: algorithmGraphFromJSON(JSON.stringify({ "nodes": { "cde7910a-b875-466d-b6cd-d7b648a68842": { "id": "cde7910a-b875-466d-b6cd-d7b648a68842", "position": { "x": 544, "y": 237 }, "name": "generate::RandomFactory", "width": 162.64999389648438, "height": 84, "params": [], "templateParams": ["int"], "resultType": "int", "nodeType": "algorithm", "overloads": [{ "params": [], "resultType": "int" }] }, "7b814a0f-4532-4d1d-9367-919e99caf918": { "id": "7b814a0f-4532-4d1d-9367-919e99caf918", "position": { "x": 532, "y": 380 }, "name": "generate::RandomFactory", "width": 162.64999389648438, "height": 84, "params": [], "templateParams": ["int"], "resultType": "int", "nodeType": "algorithm", "overloads": [{ "params": [], "resultType": "int" }] }, "c4ff20e4-f5b2-49c7-a78b-7e4cc5de2945": { "id": "c4ff20e4-f5b2-49c7-a78b-7e4cc5de2945", "position": { "x": 957, "y": 506 }, "name": "generate::RandomFactory", "width": 162.64999389648438, "height": 84, "params": [{ "name": "arg0", "type": "int" }, { "name": "arg1", "type": "int" }], "templateParams": ["int"], "resultType": "int", "nodeType": "algorithm", "overloads": [{ "params": [{ "name": "arg0", "type": "int" }, { "name": "arg1", "type": "int" }], "resultType": "int" }] }, "5d89f162-52e0-4f41-904a-da4a196ab05b": { "id": "5d89f162-52e0-4f41-904a-da4a196ab05b", "position": { "x": 1285, "y": 203 }, "name": "Output", "width": 81.06666564941406, "height": 64, "params": [{ "name": "input", "type": "abstraction::UnspecifiedType" }], "templateParams": [], "resultType": "", "nodeType": "output", "overloads": [{ "params": [{ "name": "arg0", "type": "int" }, { "name": "arg1", "type": "int" }], "resultType": "int" }] }, "e2b97cfb-869c-46ac-8e39-ea8de0b182a9": { "id": "e2b97cfb-869c-46ac-8e39-ea8de0b182a9", "position": { "x": 1354, "y": 355 }, "name": "Output", "width": 81.06666564941406, "height": 64, "params": [{ "name": "input", "type": "abstraction::UnspecifiedType" }], "templateParams": [], "resultType": "", "nodeType": "output", "overloads": [{ "params": [{ "name": "arg0", "type": "int" }, { "name": "arg1", "type": "int" }], "resultType": "int" }] }, "e1b11dc8-7e9b-4254-aa73-48beeb92184d": { "id": "e1b11dc8-7e9b-4254-aa73-48beeb92184d", "position": { "x": 1327, "y": 520 }, "name": "Output", "width": 81.06666564941406, "height": 64, "params": [{ "name": "input", "type": "abstraction::UnspecifiedType" }], "templateParams": [], "resultType": "", "nodeType": "output", "overloads": [{ "params": [{ "name": "arg0", "type": "int" }, { "name": "arg1", "type": "int" }], "resultType": "int" }] } }, "edges": { "952f72ca-ff88-4d5e-a1ef-4838af946dce": { "id": "952f72ca-ff88-4d5e-a1ef-4838af946dce", "startNodeId": "cde7910a-b875-466d-b6cd-d7b648a68842", "endNodeId": "c4ff20e4-f5b2-49c7-a78b-7e4cc5de2945", "endParamIndex": 0 }, "4c867eb4-5fb0-401c-ac5a-39473cb919ce": { "id": "4c867eb4-5fb0-401c-ac5a-39473cb919ce", "startNodeId": "7b814a0f-4532-4d1d-9367-919e99caf918", "endNodeId": "c4ff20e4-f5b2-49c7-a78b-7e4cc5de2945", "endParamIndex": 1 }, "81fd753d-f396-450b-9531-448a53958a62": { "id": "81fd753d-f396-450b-9531-448a53958a62", "startNodeId": "cde7910a-b875-466d-b6cd-d7b648a68842", "endNodeId": "5d89f162-52e0-4f41-904a-da4a196ab05b", "endParamIndex": 0 }, "0ce62b4f-6b24-4284-a86a-b919fffc82d9": { "id": "0ce62b4f-6b24-4284-a86a-b919fffc82d9", "startNodeId": "7b814a0f-4532-4d1d-9367-919e99caf918", "endNodeId": "e2b97cfb-869c-46ac-8e39-ea8de0b182a9", "endParamIndex": 0 }, "5f462935-8351-44b3-8ddd-93c108bbc872": { "id": "5f462935-8351-44b3-8ddd-93c108bbc872", "startNodeId": "c4ff20e4-f5b2-49c7-a78b-7e4cc5de2945", "endNodeId": "e1b11dc8-7e9b-4254-aa73-48beeb92184d", "endParamIndex": 0 } } }))
		}
	]

	subCanvases.map((subCanvasItem, index) => {
		const handleMultiNodeClick = useCallback(
			() => {
				const subCanvasString = subCanvasItem.graph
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

		subCanvasItem.handler = handleMultiNodeClick
		subCanvasItem.name = `${index} - ${subCanvasItem.name}`
		return subCanvasItem

	})

	//TODO delete deadcode
	/*
		const handleMultiNodeClick = useCallback(
			() => {
				const subCanvasString = { "nodes": { "17447b1f-1454-494e-8a1e-0a63ca8caddd": { "id": "17447b1f-1454-494e-8a1e-0a63ca8caddd", "position": { "x": 564.6633333333333, "y": 516.4166666666666 }, "name": "string::generate::RandomStringFactory", "width": 215.9166717529297, "height": 64, "params": [{ "name": "size", "type": "long unsigned" }, { "name": "alphabet", "type": "ext::set<Universal type>" }], "templateParams": [], "resultType": "string::LinearString<Universal type>", "nodeType": "algorithm", "value": "", "overloads": [{ "docs": "Generates a random string of given size\n\n@param size the length of the generated string\n@param alphabet alphabet of the generated string\n@return random string", "params": [{ "name": "size", "type": "long unsigned" }, { "name": "alphabet", "type": "ext::set<Universal type>" }], "resultType": "string::LinearString<Universal type>" }], "docs": "Generates a random string of given size\n\n@param size the length of the generated string\n@param alphabet alphabet of the generated string\n@return random string" }, "25126929-ae81-4fdf-a89d-255e9a9235ab": { "id": "25126929-ae81-4fdf-a89d-255e9a9235ab", "position": { "x": 833.4300000000001, "y": 613.0066666666665 }, "name": "string::transform::StringReverse", "width": 144.98332977294922, "height": 64, "params": [{ "name": "arg", "type": "string::LinearString<Universal type>" }], "templateParams": [], "resultType": "string::LinearString<Universal type>", "nodeType": "algorithm", "value": "", "overloads": [{ "docs": "Implements the reverse of a string.\n\n@param arg the string to reverse\n@return string arg ^ R", "params": [{ "name": "arg", "type": "string::LinearString<Universal type>" }], "resultType": "string::LinearString<Universal type>" }], "docs": "Implements the reverse of a string.\n\n@param arg the string to reverse\n@return string arg ^ R" }, "894f40cd-48ff-482e-b0eb-98768dc26b89": { "id": "894f40cd-48ff-482e-b0eb-98768dc26b89", "position": { "x": 1148, "y": 324 }, "name": "Output", "width": 81.06666564941406, "height": 64, "params": [{ "name": "input", "type": "abstraction::UnspecifiedType" }], "templateParams": [], "resultType": "", "nodeType": "output" }, "41c256c8-4a4e-4a12-ae50-19f953b74f0b": { "id": "41c256c8-4a4e-4a12-ae50-19f953b74f0b", "position": { "x": 1166, "y": 611 }, "name": "Output", "width": 81.06666564941406, "height": 64, "params": [{ "name": "input", "type": "abstraction::UnspecifiedType" }], "templateParams": [], "resultType": "", "nodeType": "output" }, "549e0e15-acd2-4a99-a03a-57531cdc514d": { "id": "549e0e15-acd2-4a99-a03a-57531cdc514d", "position": { "x": 993, "y": 163 }, "name": "string::transform::StringConcatenate", "width": 187.96665954589844, "height": 64, "params": [{ "name": "first", "type": "string::LinearString<Universal type>" }, { "name": "second", "type": "string::LinearString<Universal type>" }], "templateParams": [], "resultType": "string::LinearString<Universal type>", "nodeType": "algorithm", "overloads": [{ "docs": "Implements concatenation of two strings.\n\n@param first the first string to concatenate\n@param second the second string to concatenate\n@return string first . second", "params": [{ "name": "first", "type": "string::LinearString<Universal type>" }, { "name": "second", "type": "string::LinearString<Universal type>" }], "resultType": "string::LinearString<Universal type>" }], "docs": "Implements concatenation of two strings.\n\n@param first the first string to concatenate\n@param second the second string to concatenate\n@return string first . second" }, "96b5a850-19a2-4bca-99db-c7a4acaaf4b8": { "id": "96b5a850-19a2-4bca-99db-c7a4acaaf4b8", "position": { "x": 1227, "y": 159 }, "name": "Output", "width": 81.06666564941406, "height": 64, "params": [{ "name": "input", "type": "abstraction::UnspecifiedType" }], "templateParams": [], "resultType": "", "nodeType": "output", "overloads": [{ "docs": "Implements concatenation of two strings.\n\n@param first the first string to concatenate\n@param second the second string to concatenate\n@return string first . second", "params": [{ "name": "first", "type": "string::LinearString<Universal type>" }, { "name": "second", "type": "string::LinearString<Universal type>" }], "resultType": "string::LinearString<Universal type>" }], "docs": "Implements concatenation of two strings.\n\n@param first the first string to concatenate\n@param second the second string to concatenate\n@return string first . second" } }, "edges": { "8b8350d0-9bbf-441b-b8bd-8547f0db4981": { "id": "8b8350d0-9bbf-441b-b8bd-8547f0db4981", "startNodeId": "17447b1f-1454-494e-8a1e-0a63ca8caddd", "endNodeId": "25126929-ae81-4fdf-a89d-255e9a9235ab", "endParamIndex": 0 }, "b9766f47-694b-4854-8154-9c9142470841": { "id": "b9766f47-694b-4854-8154-9c9142470841", "startNodeId": "17447b1f-1454-494e-8a1e-0a63ca8caddd", "endNodeId": "894f40cd-48ff-482e-b0eb-98768dc26b89", "endParamIndex": 0 }, "a4a3bc8a-a132-4d82-afde-2d8ecc05970c": { "id": "a4a3bc8a-a132-4d82-afde-2d8ecc05970c", "startNodeId": "25126929-ae81-4fdf-a89d-255e9a9235ab", "endNodeId": "41c256c8-4a4e-4a12-ae50-19f953b74f0b", "endParamIndex": 0 }, "1e0c450e-dd34-4a83-a938-68a6c8940968": { "id": "1e0c450e-dd34-4a83-a938-68a6c8940968", "startNodeId": "17447b1f-1454-494e-8a1e-0a63ca8caddd", "endNodeId": "549e0e15-acd2-4a99-a03a-57531cdc514d", "endParamIndex": 0 }, "f064e1e0-a10b-42b6-92fb-c805bbae4bca": { "id": "f064e1e0-a10b-42b6-92fb-c805bbae4bca", "startNodeId": "25126929-ae81-4fdf-a89d-255e9a9235ab", "endNodeId": "549e0e15-acd2-4a99-a03a-57531cdc514d", "endParamIndex": 1 }, "800f92a3-3cea-4bec-9a28-c7ea26e6152e": { "id": "800f92a3-3cea-4bec-9a28-c7ea26e6152e", "startNodeId": "549e0e15-acd2-4a99-a03a-57531cdc514d", "endNodeId": "96b5a850-19a2-4bca-99db-c7a4acaaf4b8", "endParamIndex": 0 } } }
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
	*/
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
			//{ name: "Multi Node", desc: "Placeholder node for testing", handler: handleMultiNodeClick }
		],
	}, {
		fields: subCanvases.map((subCanvasItem) => ({
			name: subCanvasItem.name,
			desc: subCanvasItem.desc,
			handler: subCanvasItem.handler
		})),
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
