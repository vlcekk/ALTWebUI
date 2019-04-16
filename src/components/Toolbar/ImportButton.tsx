import * as React from 'react'
import { useDispatch, useMappedState } from 'redux-react-hook'

import ImportIcon from '@material-ui/icons/CloudUpload'

import { Actions, State as ReduxState } from '../../reducers'
import { loadData } from '../../utils/import'
import positionForce from '../../utils/positioning/force'
import positionLayer from '../../utils/positioning/layered'
import ElementButton from './ElementButton'

function ImportButton() {
	const dispatch = useDispatch()
	const fileInput = React.createRef<HTMLInputElement>()
	const mapState = React.useCallback(
		(state: ReduxState) => ({
			algorithm: state.toolbar.algorithm
		}),
		[]
	)
	const { algorithm } = useMappedState(mapState)

	const handleImport = React.useCallback(() => {
		if (fileInput && fileInput.current) {
			fileInput.current.click()
		}
	}, [fileInput, fileInput.current])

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
						dispatch(Actions.set(chosenPosition(result.data)))
						dispatch(Actions.setConfirmText('Automata imported'))
					} else if (result.errors)
						dispatch(Actions.setErrors(result.errors))
				})
				reader.readAsText(file, 'utf-8')
			}
			e.target.value = ''
		},
		[algorithm]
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
