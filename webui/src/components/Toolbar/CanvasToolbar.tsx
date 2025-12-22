import React from 'react'
import { Paper } from '@material-ui/core'
import ZoomInIcon from '@material-ui/icons/ZoomIn'
import ZoomOutIcon from '@material-ui/icons/ZoomOut'
import MoveIcon from '@material-ui/icons/OpenWith'
import SelectIcon from '@material-ui/icons/TouchApp'
import GridIcon from '@material-ui/icons/GridOn'
import SettingsIcon from '@material-ui/icons/Settings'
import ElementButton from './ElementButton'
import { CursorMode } from '../../interfaces/Canvas'
import { Save } from '@material-ui/icons'

interface CanvasToolbarProps {
	cursorMode: CursorMode
	gridOn: boolean
	onSelectCursorMode: () => void
	onMoveCursorMode: () => void
	onZoomIn: () => void
	onZoomOut: () => void
	onGrid: () => void
	onAdvancedSettings?: () => void
	saveSubcanvas?: () => void
}

export const CanvasToolbar = (props: CanvasToolbarProps) => {
	const {
		cursorMode,
		gridOn: gridSelected,
		onSelectCursorMode,
		onMoveCursorMode,
		onZoomIn,
		onZoomOut,
		onGrid,
		onAdvancedSettings,
		saveSubcanvas
	} = props

	return (
		<Paper>
			<ElementButton
				Icon={SelectIcon}
				label="Select mode"
				selected={cursorMode === 'select'}
				onAction={onSelectCursorMode}
			/>
			<ElementButton
				Icon={MoveIcon}
				label="Move mode"
				selected={cursorMode === 'move'}
				onAction={onMoveCursorMode}
			/>
			<ElementButton
				Icon={ZoomInIcon}
				label="Zoom in"
				selected={false}
				onAction={onZoomIn}
			/>
			<ElementButton
				Icon={ZoomOutIcon}
				label="Zoom out"
				selected={false}
				onAction={onZoomOut}
			/>
			<ElementButton
				Icon={GridIcon}
				label="Toggle grid"
				selected={gridSelected}
				onAction={onGrid}
			/>
			<ElementButton
				Icon={SettingsIcon}
				label="Advanced settings"
				selected={false}
				onAction={onAdvancedSettings} />
			<ElementButton
				Icon={Save}
				label="Save canvas as subCanvas"
				selected={false}
				onAction={saveSubcanvas} />
		</Paper>
	)
}
