import React from 'react'
import { Paper } from '@material-ui/core'
import ElementButton from '../../Toolbar/ElementButton'
import { CloudDownload as DownloadIcon } from '@material-ui/icons'

interface AlgorithmImportExportToolbarProps {
	onImport?: (e: React.MouseEvent) => void
	onExport?: (e: React.MouseEvent) => void
}

export const AlgorithmImportExportToolbar = (
	props: AlgorithmImportExportToolbarProps
) => (
	<Paper>
		<ElementButton
			Icon={DownloadIcon}
			label="Export"
			onAction={props.onExport}
		/>
	</Paper>
)
