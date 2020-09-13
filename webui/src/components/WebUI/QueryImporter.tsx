import { useLayoutEffect, memo } from 'react'
import { useDispatch } from 'react-redux'
import { algorithmGraphFromJSON } from '../../interfaces/AlgorithmGraph'
import { algorithmDataActions } from '../../reducers/algorithmData'
import { useSnackbar } from 'notistack'

const { importGraph } = algorithmDataActions

export const QueryImporter = memo(() => {
	const dispatch = useDispatch()
	const { enqueueSnackbar } = useSnackbar()

  // eslint-disable-next-line
	useLayoutEffect(() => {
		const urlParams = new URLSearchParams(window.location.search)
		const importUrl = urlParams.get('importUrl')

		if (!importUrl) return

		fetch(importUrl)
			.then((res) => res.text())
			.then((json) => algorithmGraphFromJSON(json))
			.then((algorithmGraph) => dispatch(importGraph(algorithmGraph)))
			.catch((err) => {
				console.error(err)
				enqueueSnackbar('Error while importing project', {
					variant: 'error'
				})
      })
      // eslint-disable-next-line
	}, [])

	return null
})
