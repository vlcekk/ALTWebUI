import React, { useCallback } from 'react'
import { Algorithm, Overload } from '../../../../interfaces/Algorithms'
import { OverloadListItem } from './OverloadListItem'
import { Actions } from '../../../../reducers'
import { useDispatch, batch } from 'react-redux'

interface AlgorithmListItemProps {
	algorithm: Algorithm
}
const { setBuildNode, updateGhostNode, setAlgorithmToolbarOpen } = Actions

export const AlgorithmListItem = (props: AlgorithmListItemProps) => {
	const { algorithm } = props
	const dispatch = useDispatch()

	const handleClick = useCallback(
		(overload: Overload) =>
			batch(() => {
				dispatch(setBuildNode(true))
				dispatch(
					updateGhostNode({
						name: algorithm.name,
						templateParams: algorithm.templateParams,
						height: Math.max(overload.params.length * 25, 75),
						nodeType: 'algorithm',
						...overload,
					})
				)
				dispatch(setAlgorithmToolbarOpen(false))
			}),
		[dispatch, algorithm]
	)

	return (
		<>
			{algorithm.overloads.map((overload, index) => (
				<OverloadListItem
					key={index}
					overload={overload}
					onClick={handleClick}
				/>
			))}
		</>
	)
}
