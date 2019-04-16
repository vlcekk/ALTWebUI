import * as React from 'react'
import { useDispatch, useMappedState } from 'redux-react-hook'

import ExportIcon from '@material-ui/icons/CloudDownload'

import { Actions, State as ReduxState } from '../../reducers'
import { downloadData, Variant as ExportVariant } from '../../utils/export'
import MenuButton from './MenuButton'

function ExportButton() {
	const dispatch = useDispatch()
	const mapState = React.useCallback(
		(state: ReduxState) => ({
			data: state.data.present
		}),
		[]
	)
	const { data } = useMappedState(mapState)

	const handleExport = React.useCallback(
		(variant: ExportVariant) => () => {
			if (
				(variant === 'txt' || variant === 'txt-fit') &&
				[
					...Object.values(data.states).map(s => s.name),
					...Object.values(data.transitions).map(t => t.name)
				].reduce(
					(acc, curr) => (acc ? acc : curr.includes('\n')),
					false
				)
			) {
				dispatch(
					Actions.addError(
						"Can't export to text files when element names have line breaks"
					)
				)
			} else {
				console.log([
					...Object.values(data.states).map(s => s.name),
					...Object.values(data.transitions).map(t => t.name)
				])
				downloadData(data, variant)
			}
		},
		[data]
	)

	return (
		<MenuButton
			Icon={ExportIcon}
			label="Export to file"
			selected={false}
			menuItems={[
				{
					label: 'json',
					onAction: handleExport('json')
				},
				{
					label: 'json - xstate',
					onAction: handleExport('json-xstate')
				},
				{
					label: 'txt',
					onAction: handleExport('txt')
				},
				{
					label: 'txt - fit',
					onAction: handleExport('txt-fit')
				}
			]}
		/>
	)
}

export default ExportButton
