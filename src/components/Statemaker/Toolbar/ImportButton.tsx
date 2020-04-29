import * as React from 'react'
import ImportIcon from '@material-ui/icons/CloudUpload'
import ElementButton from '../../Toolbar/ElementButton'

export interface ImportButtonProps {
	onImport?: (filename: string, data: string) => void
}

/**
 * Manages importing state machine from file
 *
 * @returns
 */
const ImportButton = (props: ImportButtonProps) => {
	const { onImport } = props
	// Reference to hidden file input element
	const fileInput = React.createRef<HTMLInputElement>()

	// Click on hidden file input
	const handleImport = React.useCallback(() => {
		if (fileInput && fileInput.current) {
			fileInput.current.click()
		}
	}, [fileInput])

	// Loads selected file and imports
	const handleLoadFile = React.useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			const files = e.target.files
			// Allow anly loading 1 file at once
			if (!files || files.length !== 1) return
			const file = files[0]
			const reader = new FileReader()

			reader.addEventListener('loadend', () =>
				onImport?.(file.name, reader.result as string)
			)

			reader.readAsText(file, 'utf-8')
			e.target.value = ''
		},
		[onImport]
	)

	return (
		<React.Fragment>
			<input
				ref={fileInput}
				type="file"
				accept="application/json, text/plain, .json, .txt"
				onChange={handleLoadFile}
				style={{
					position: 'absolute',
					display: 'none'
				}}
			/>
			<ElementButton
				Icon={ImportIcon}
				label="Import from file"
				onAction={handleImport}
			/>
		</React.Fragment>
	)
}

export default ImportButton
