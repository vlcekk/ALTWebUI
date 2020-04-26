import React, { useState, useCallback } from 'react'
import { Collapse, List, ListItem, ListItemText } from '@material-ui/core'
import ExpandLessIcon from '@material-ui/icons/ExpandLess'
import ExpandMoreIcon from '@material-ui/icons/ExpandMore'
import { AlgorithmCategory } from '../../../../interfaces/AlgorithmCategory'
import { makeStyles } from '@material-ui/styles'
import { WebUITheme } from '../../../../interfaces/Theme'
import { AlgorithmListItem } from './AlgorithmsListItem'

interface AlgorithmCategoryListProps {
	algorithmCategory: AlgorithmCategory
	filter: string
}

const useStyles = makeStyles<WebUITheme>((theme) => ({
	nestedList: {
		paddingLeft: theme.spacing(1),
	},
}))

const filterCategory = (category: string, filter: string) =>
	category.toLocaleUpperCase().startsWith(filter.toLocaleUpperCase())

const filterSubcategories = (
	algorithmCategory: AlgorithmCategory,
	filter: string
): boolean =>
	algorithmCategory.subcategories.some((algorithmCategory) =>
		filterCategory(algorithmCategory.categoryName, filter)
	)

export const AlgorithmCategoryList = (props: AlgorithmCategoryListProps) => {
	const { algorithmCategory, filter } = props
	const classes = useStyles()
	const [open, setOpen] = useState<boolean>(false)

	const handleExpand = useCallback(() => setOpen(!open), [open])

	const include = filterCategory(algorithmCategory.categoryName, filter)
	const includeSubcategories =
		filterSubcategories(algorithmCategory, filter)

	if (!(include || includeSubcategories)) return null

	const subcategoryFilter = !include && includeSubcategories ? filter : ''

	return (
		<>
			<ListItem button onClick={handleExpand}>
				<ListItemText>{algorithmCategory.categoryName}</ListItemText>
				{open ? <ExpandLessIcon /> : <ExpandMoreIcon />}
			</ListItem>
			<Collapse in={open} unmountOnExit>
				<List className={classes.nestedList}>
					{algorithmCategory.subcategories
						.valueSeq()
						.map((subcategory, index) => (
							<AlgorithmCategoryList
								key={index}
								algorithmCategory={subcategory}
								filter={subcategoryFilter}
							/>
						))
						.toArray()}
					{algorithmCategory.algorithms.map((algorithm, index) => (
						<AlgorithmListItem
							key={`a${index}`}
							algorithm={algorithm}
						/>
					))}
				</List>
			</Collapse>
		</>
	)
}
