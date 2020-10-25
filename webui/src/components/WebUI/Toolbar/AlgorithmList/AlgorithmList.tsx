import React, { useState, useCallback } from 'react'
import { List, ListItem, TextField, makeStyles } from '@material-ui/core'
import { categorizeAlgorithms } from '../../../../interfaces/AlgorithmCategory'
import { AlgorithmCategoryList } from './AlgorithmCategoryList'
import { algorithms as algorithmsJSON } from '../../../../static_jsons/algorithms.json'

const algorithms = categorizeAlgorithms(algorithmsJSON)

const useStyles = makeStyles({
	textField: {
		width: '100%'
	},
	root: {
		'& > div': {
			border: 'unset'
		}
	}
})

const AlgorithmList = () => {
	const classes = useStyles()
	const [filter, setFilter] = useState<string>('')

	const handleFilterChange = useCallback(
		(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
			setFilter(e.target.value),
		[]
	)

	const handleKeyDown = useCallback(
		(e: React.KeyboardEvent) => e.stopPropagation(),
		[]
	)

	return (
		<List className={classes.root}>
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
