import React, { useState, useCallback } from 'react'
import { Collapse, List, ListItem, ListItemText } from '@material-ui/core'
import ExpandLessIcon from '@material-ui/icons/ExpandLess'
import ExpandMoreIcon from '@material-ui/icons/ExpandMore'
import { AlgorithmCategory } from '../../interfaces/AlgorithmCategory'
import { makeStyles } from '@material-ui/styles'
import { WebUITheme } from '../../interfaces/Theme'
import { AlgorithmListItem } from './AlgorithmsListItem'

interface AlgorithmCategoryListProps {
	algorithmCategory: AlgorithmCategory
}

const useStyles = makeStyles<WebUITheme>((theme) => ({
	nestedList: {
		paddingLeft: theme.spacing(1),
	},
}))

export const AlgorithmCategoryList = (props: AlgorithmCategoryListProps) => {
	const { algorithmCategory } = props
	const classes = useStyles()
	const [open, setOpen] = useState<boolean>(false)

	const handleExpand = useCallback(() => setOpen(!open), [open])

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
