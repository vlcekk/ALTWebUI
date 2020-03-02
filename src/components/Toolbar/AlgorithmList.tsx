import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector, batch } from 'react-redux'
import { makeStyles, List, ListItem, ListItemText } from '@material-ui/core'
import { Actions, ReduxState } from '../../reducers'
import { Overload, Algorithms } from '../../interfaces/Algorithms'

const { setBuildNode, updateGhostNode } = Actions

export interface AlgorithmListProps {}

const useStyles = makeStyles({})

const AlgorithmList = (props: AlgorithmListProps) => {
	const dispatch = useDispatch()
	const classes = useStyles()

	const [algorithms, setAlgorithms] = useState<Algorithms>({})

	const state = useSelector((state: ReduxState) => ({
		algorithmsService: state.service.algorithmsService,
		buildNode: state.algorithmCanvas.buildNode
	}))

	const { algorithmsService, buildNode } = state

	useEffect(() => {
		algorithmsService.fetchAlgorithms().then(newAlgorithms => {
			setAlgorithms(newAlgorithms)
		})
	}, [algorithmsService])

	return (
		<div
			style={{
				overflow: 'scroll',
				height: '100%'
			}}
		>
			<ul>
				{algorithms !== undefined &&
					Object.keys(algorithms).flatMap(
						(algorithmName: string, algorithmIndex: number) =>
							algorithms[algorithmName].map(
								(overload: Overload, overloadIndex: number) => (
									<li // TODO optimize this using useCallback
										onClick={() =>
											!buildNode &&
											batch(() => {
												dispatch(setBuildNode(true))
												dispatch(
													updateGhostNode({
														name: algorithmName,
														width: 50,
														height: 100,
														nodeType: 'algorithm',
														...overload
													})
												)
											})
										}
										key={
											// doesn't work for algorithms with more than 100 overloads
											algorithmIndex * 1000 +
											overloadIndex
										}
									>
										<p>{algorithmName}</p>
									</li>
								)
							)
					)}
			</ul>
		</div>
	)
}

export default AlgorithmList
