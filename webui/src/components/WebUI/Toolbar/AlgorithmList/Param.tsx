import React from 'react'
import { AlibType } from '../../../../interfaces/Algorithms'
import { Typography, Tooltip } from '@material-ui/core'
import { removeTemplate } from '../../../../utils/removeTemplate'

interface ParamProps {
	name: string
	type: AlibType
	nameVariant: 'subtitle1' | 'subtitle2'
}

export const Param = (props: ParamProps) => {
	const { name, type, nameVariant } = props
  const templateLessType = removeTemplate(type)

	return (
		<div>
			<Typography variant={nameVariant}>{name}</Typography>
			{templateLessType !== type ? (
				<Tooltip title={type} placement="bottom-start">
					<Typography color="secondary" variant="body2">
						{templateLessType}
					</Typography>
				</Tooltip>
			) : (
				<Typography color="secondary" variant="body2">
					{type}
				</Typography>
			)}
		</div>
	)
}
