import React, { useState, useCallback } from 'react'
import { useSelector } from 'react-redux'
import { ReduxState } from 'reducers'
import {
	Tooltip,
	List,
	ListItem,
	TextField,
	IconButton,
	makeStyles,
	FormLabel,
	FormGroup,
	FormControlLabel,
	Checkbox
} from '@material-ui/core'
import { AlgorithmCategory } from 'interfaces/Algorithms'
import { AlgorithmCategoryList } from 'components/WebUI/Toolbar/AlgorithmList/AlgorithmCategoryList'
import { ClearOutlined } from '@material-ui/icons';
import { theme } from 'interfaces/Theme'

const useStyles = makeStyles({
	textField: {
		width: '100%'
	},
	root: {
		'& > div': {
			border: 'unset'
		}
	},
	formControl: {
		margin: theme.spacing(1)
	}
})

const AlgorithmList = () => {
	const classes = useStyles()
	const [filter, setFilter] = React.useState({
		name: false,
		parameter: false,
		returnValue: false,
		docs: false,
	})
	const [value, setValue] = useState<string>('')

	const handleChange = useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			setFilter({...filter, [e.target.name]: e.target.checked})
		},
		[filter]
	)

	const { algorithms } = useSelector((state: ReduxState) => ({
		algorithms: state.workerDefinitions.algorithms
	}))

	const handleFilterChange = useCallback(
		(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
			setValue(e.target.value),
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
					value={value}
					onChange={handleFilterChange}
					onKeyDown={handleKeyDown}
				/>
				<Tooltip title="Clear filter" aria-label="delete" placement="left">
					<IconButton aria-label="delete" color="primary" onClick={() => {setValue('')}}>
						<ClearOutlined/>
					</IconButton>
				</Tooltip>
			</ListItem>
			<ListItem>
				<FormLabel component="legend">Filter by</FormLabel>
			</ListItem>
			<ListItem>
				<FormGroup row>
					<FormControlLabel
						control={
							<Checkbox
								checked={filter.name}
								onChange={handleChange}
								name="name"
								color="primary"
							/>
						}
						label="name"
					/>
					<FormControlLabel
						control={
							<Checkbox
								checked={filter.parameter}
								onChange={handleChange}
								name="parameter"
								color="primary"
							/>
						}
						label="parameter"
					/>
					<FormControlLabel
						control={
							<Checkbox
								checked={filter.returnValue}
								onChange={handleChange}
								name="returnValue"
								color="primary"
							/>
						}
						label="return value"
					/>
					<FormControlLabel
						control={
							<Checkbox
								checked={filter.docs}
								onChange={handleChange}
								name="docs"
								color="primary"
							/>
						}
						label="docs"
					/>
				</FormGroup>
			</ListItem>
			{algorithms
				.valueSeq()
				.map((category: AlgorithmCategory, index: number) => (
					<AlgorithmCategoryList
						key={index}
						algorithmCategory={category}
						filter={value}
					/>
				))
				.toArray()}
		</List>
	)
}

export default AlgorithmList
