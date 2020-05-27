import React from 'react'
import { Paper } from '@material-ui/core'
import ElementButton from '../../Toolbar/ElementButton'
import {
	CloudDownload as DownloadIcon,
} from '@material-ui/icons'
import ImportButton, { ImportButtonProps } from '../../Statemaker/Toolbar/ImportButton'

interface AlgorithmImportExportToolbarProps {
	onExport?: (e: React.MouseEvent) => void
	onImport?: ImportButtonProps['onImport']
}

export const AlgorithmImportExportToolbar = (
	props: AlgorithmImportExportToolbarProps
) => (
	<Paper>
		<ElementButton
			Icon={DownloadIcon}
			label="Export to file"
			onAction={props.onExport}
		/>
		<ImportButton onImport={props.onImport} />
	</Paper>
)
