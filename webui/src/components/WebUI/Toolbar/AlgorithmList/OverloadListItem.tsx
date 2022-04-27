import React, { useCallback } from 'react'
import { AlgorithmParam, Overload } from 'interfaces/Algorithms'
import {
	List,
	ListItem,
	ListItemText,
	makeStyles,
	Divider,
	Paper
} from '@material-ui/core'
import { theme } from '../../../../interfaces/Theme'
import { Param } from './Param'
import { Doxygen } from './Doxygen'

interface OverloadListItemProps {
	overloads: Overload[]
	docs?: string
	onClick?: (overload: Overload[], docs?: string) => void
}

const useStyles = makeStyles({
	root: {
		padding: theme.spacing(1)
	},
	paper: {
		width: '100%'
	},
	listItemText: {
		display: 'flex',
		flexDirection: 'column',
		padding: 'unset',
		'& > *': {
			marginBottom: theme.spacing(0)
		},
		'& > :last-child': {
			marginBottom: theme.spacing(0)
		}
	},
	overload: {
		padding: '0',
	},
})

export function createParam(param: any, idx: number) {
	// Let's consider param names that are named 'arg<i>' as unnamed, i.e., remove 'name' key
	const ARG_REGEXP = /^arg\d+$/g
	if (param.name.match(ARG_REGEXP)) {
		const {name, ...nparam} = param;
		param = nparam;
	}

	return (
		<React.Fragment key={idx}>
			<Param {...param} order={idx} />
		</React.Fragment>
	)
}

export const OverloadListItem = (props: OverloadListItemProps) => {
	const { overloads, docs, onClick } = props
	const classes = useStyles()

	const params = (): AlgorithmParam[] => {
		if (overloads.length === 1)
			return overloads[0].params

		if (overloads.length > 1) {
			return overloads[0].params.map((param, index) => {
				const indexParam = index + 1
				return { name: "param" + indexParam , type: '' } as AlgorithmParam
			})
		}

		return []
	}

	const returnType = () : string => {
		if (overloads.every((overload) => overload.resultType === overloads[0].resultType))
			return overloads[0].resultType

		return "various types"
	}

	const getDocs = overloads.length === 1 ? overloads[0].docs : docs

	const handleClick = useCallback(() => onClick?.(overloads, getDocs), [
		onClick,
		overloads,
		getDocs
	])

	return (
		<Paper className={classes.paper} variant="outlined">
			<ListItem className={classes.root} button onClick={handleClick}>
				<ListItemText
					className={classes.listItemText}
					disableTypography
				>
					<List dense className={classes.overload}>
						{params().map((param, paramIndex) => createParam(param, paramIndex + 1))}
						<Param
							type={returnType()}
							order="return"
						/>
						{getDocs && (
							<>
								<Divider />
								<Doxygen docstring={getDocs} />
							</>
						)}
					</List>
				</ListItemText>
			</ListItem>
		</Paper>
	)
}
