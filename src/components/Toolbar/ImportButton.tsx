import * as React from 'react'
import { useActions, useSelector } from 'react-redux'

import ImportIcon from '@material-ui/icons/CloudUpload'

import { Actions, State as ReduxState } from '../../reducers'
import { loadData } from '../../utils/import'
import positionForce from '../../utils/positioning/force'
import positionLayer from '../../utils/positioning/layered'
import ElementButton from './ElementButton'

function ImportButton() {
	const actions = useActions(Actions, [])
	const fileInput = React.createRef<HTMLInputElement>()
	const { algorithm } = useSelector(
		(state: ReduxState) => ({
			algorithm: state.toolbar.algorithm
		}),
		[]
	)

	const handleImport = React.useCallback(() => {
		if (fileInput && fileInput.current) {
			fileInput.current.click()
		}
	}, [fileInput])

	const handleLoadFile = React.useCallback(
		(e: React.ChangeEvent<HTMLInputElement>) => {
			const files = e.target.files
			if (files && files.length === 1) {
				const file = files[0]
				const reader = new FileReader()

				const filename = file.name.split('.')
				if (
					filename.length !== 2 ||
					!['json', 'txt'].includes(filename[1])
				) {
					return
				}

				reader.addEventListener('loadend', () => {
					const dataString = reader.result as string
					const result = loadData(dataString, filename[1])

					let chosenPosition = positionLayer
					if (algorithm === 'force') chosenPosition = positionForce

					if (result.data) {
						actions.set(chosenPosition(result.data))
						actions.setConfirmText('Automata imported')
					} else if (result.errors) {
						actions.setErrors(result.errors)
					}
				})
				reader.readAsText(file, 'utf-8')
			}
			e.target.value = ''
		},
		[actions, algorithm]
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
