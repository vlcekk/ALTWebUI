import * as React from 'react'
import { useMappedState } from 'redux-react-hook'

import ExportIcon from '@material-ui/icons/CloudDownload'

import { State as ReduxState } from '../../reducers'
import { downloadData, Variant as ExportVariant } from '../../utils/export'
import MenuButton from './MenuButton'

function ExportButton() {
	const mapState = React.useCallback(
		(state: ReduxState) => ({
			data: state.data
		}),
		[]
	)
	const { data } = useMappedState(mapState)

	const handleExport = React.useCallback(
		(variant: ExportVariant) => () => {
			downloadData(data, variant)
		},
		[data]
	)

	return (
		<MenuButton
			Icon={ExportIcon}
			label="Export"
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
