import React from 'react'
import { Map } from 'immutable'
import { List } from '@material-ui/core'
import {
	AlgorithmCategory
} from '../../interfaces/AlgorithmCategory'
import { AlgorithmCategoryList } from './AlgorithmCategoryList'

export interface AlgorithmListProps {
	algorithms: Map<string, AlgorithmCategory>
}

const AlgorithmList = (props: AlgorithmListProps) => {
	const { algorithms } = props

	return (
		<List>
			{algorithms.valueSeq().map((category, index) => (
				<AlgorithmCategoryList
					key={index}
					algorithmCategory={category}
				/>
			)).toArray()}
		</List>
	)
}

export default AlgorithmList
