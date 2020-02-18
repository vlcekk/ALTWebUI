import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector, batch } from 'react-redux'
import { makeStyles, List, ListItem, ListItemText } from '@material-ui/core'
import { Actions, ReduxState } from '../../reducers'
import { Overload, Algorithms } from '../../interfaces/Algorithms'

const { setBuildState, updateGhostNode } = Actions

export interface AlgorithmListProps {}

const useStyles = makeStyles({})

const AlgorithmList = (props: AlgorithmListProps) => {
	const dispatch = useDispatch()
	const classes = useStyles()

	const [algorithms, setAlgorithms] = useState<Algorithms>({})

	const state = useSelector((state: ReduxState) => ({
    algorithmsService: state.service.algorithmsService
	}))

	const { algorithmsService } = state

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
									<li onClick={() => batch(() => {
                    dispatch(setBuildState(true))
                    dispatch(updateGhostNode({
                      name: algorithmName,
                      width: 50,
                      height: 50,
                      ...overload
                    }))
                  })}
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
