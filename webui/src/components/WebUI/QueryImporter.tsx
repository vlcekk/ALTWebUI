import { useLayoutEffect, memo } from 'react'
import { useDispatch } from 'react-redux'
import { algorithmGraphFromJSON } from '../../interfaces/AlgorithmGraph'
import { algorithmDataActions } from '../../reducers/algorithmData'
import { useSnackbar } from 'notistack'
import { Base64 } from 'js-base64';

const { importGraph } = algorithmDataActions

export const QueryImporter = memo(() => {
	const dispatch = useDispatch()
	const { enqueueSnackbar } = useSnackbar()

  // eslint-disable-next-line
	useLayoutEffect(() => {
		const urlParams = new URLSearchParams(window.location.search)
		const importUrl = urlParams.get('importUrl')
		const hash = window.location.hash.substr(1)

		if (importUrl && hash) {
			enqueueSnackbar('Error while importing project, cannot import from multiple sources', { variant: 'error' })
			return
		}

		if (importUrl) {
			fetch(importUrl)
			.then((res) => res.text())
			.then((json) => algorithmGraphFromJSON(json))
			.then((algorithmGraph) => dispatch(importGraph(algorithmGraph)))
			.catch((err) => {
				console.error(err)
				enqueueSnackbar('Error while importing project', { variant: 'error' })
				})
		}

		if (hash) {
			try {
				const decoded = Base64.decode(hash)
				const graph = algorithmGraphFromJSON(decoded);
				dispatch(importGraph(graph));
			} catch (err) {
				console.log(err)
				enqueueSnackbar('Error while importing project', { variant: 'error' })
			}

		}
      // eslint-disable-next-line
	}, [])

	return null
})
