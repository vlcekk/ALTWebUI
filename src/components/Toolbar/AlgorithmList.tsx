import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector, batch } from 'react-redux'
import { makeStyles, List, ListItem, ListItemText } from '@material-ui/core'
import { Actions, ReduxState } from '../../reducers'
import { Overload, Algorithm } from '../../interfaces/Algorithms'

const { setBuildNode, updateGhostNode, setAlgorithmToolbarOpen } = Actions

export interface AlgorithmListProps {}

const useStyles = makeStyles({})

const AlgorithmList = (props: AlgorithmListProps) => {
	const dispatch = useDispatch()
	const classes = useStyles()

	const [algorithms, setAlgorithms] = useState<Algorithm[]>([])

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
				{algorithms.flatMap((algorithm, algorithmIndex) => {
					
					return algorithm.overloads.map(
						(overload: Overload, overloadIndex: number) => (
							<li // TODO optimize this using useCallback
								onClick={() =>
									!buildNode &&
									batch(() => {
										dispatch(setBuildNode(true))
										dispatch(
											updateGhostNode({
												name: algorithm.name,
												templateParams: algorithm.templateParams,
												height: 75,
												nodeType: 'algorithm',
												...overload
											})
										)
										dispatch(setAlgorithmToolbarOpen(false))
									})
								}
								key={
									// doesn't work for algorithms with more than 99 overloads
									algorithmIndex * 1000 + overloadIndex
								}
							>
								<p>
									{algorithm.name +
										algorithm.templateParams
											.reduce(
												(acc, typeParam) =>
													`${acc}, @${typeParam}`,
												''
											)
											.slice(1)}
								</p>
							</li>
						)
					)
				})}
			</ul>
		</div>
	)
}

export default AlgorithmList
