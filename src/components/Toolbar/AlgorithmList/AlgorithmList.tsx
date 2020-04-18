import React, { useState, useCallback } from 'react'
import { Map } from 'immutable'
import { List, ListItem, TextField, makeStyles } from '@material-ui/core'
import { AlgorithmCategory } from '../../../interfaces/AlgorithmCategory'
import { AlgorithmCategoryList } from './AlgorithmCategoryList'

export interface AlgorithmListProps {
	algorithms: Map<string, AlgorithmCategory>
}

const useStyles = makeStyles({
	textField: {
		width: '100%',
	},
})

const AlgorithmList = (props: AlgorithmListProps) => {
	const { algorithms } = props
	const classes = useStyles()
	const [filter, setFilter] = useState<string>('')

	const handleFilterChange = useCallback(
		(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
			setFilter(e.target.value),
		[]
	)

	const handleKeyDown = useCallback(
		(e: React.KeyboardEvent) =>
			e.stopPropagation(),
		[]
	)

	return (
		<List>
			<ListItem>
				<TextField
					className={classes.textField}
					label="Filter algorithms"
					value={filter}
					onChange={handleFilterChange}
					onKeyDown={handleKeyDown}
				/>
			</ListItem>
			{algorithms
				.valueSeq()
				.map((category, index) => (
					<AlgorithmCategoryList
						key={index}
						algorithmCategory={category}
						filter={filter}
					/>
				))
				.toArray()}
		</List>
	)
}

export default AlgorithmList
