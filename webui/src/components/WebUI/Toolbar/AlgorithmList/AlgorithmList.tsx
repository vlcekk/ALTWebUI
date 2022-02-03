import React, { useState, useCallback } from 'react'
import { Tooltip, List, ListItem, TextField, IconButton, makeStyles } from '@material-ui/core'
import { categorizeAlgorithms } from 'utils/alt/algorithmCategorization'
import { AlgorithmCategoryList } from './AlgorithmCategoryList'
import { AlgorithmCategory } from 'interfaces/AlgorithmCategory'
import { algorithms as algorithmsJSON } from '../../../../static_jsons/algorithms.json'
import { ClearOutlined } from '@material-ui/icons';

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
				<Tooltip title="Clear filter" aria-label="delete" placement="left">
					<IconButton aria-label="delete" color="primary" onClick={() => setFilter('') }>
						<ClearOutlined />
					</IconButton>
				</Tooltip>
			</ListItem>
			{algorithms
				.valueSeq()
				.map((category: AlgorithmCategory, index: number) => (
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
