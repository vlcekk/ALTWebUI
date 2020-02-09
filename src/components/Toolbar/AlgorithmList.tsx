import React, { useEffect, useMemo } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { makeStyles, List, ListItem, ListItemText } from '@material-ui/core'
import { Actions, State as ReduxState } from '../../reducers'


const { setAlgorithms } = Actions

export interface AlgorithmListProps {}

const useStyles = makeStyles({

})

const AlgorithmList = (props: AlgorithmListProps) => {
  const dispatch = useDispatch()
  const classes = useStyles()

	const state = useSelector((state: ReduxState) => ({
		algorithmsService: state.service.algorithmsService,
		algorithms: state.service.algorithms
	}))

	const { algorithmsService, algorithms } = state

	useEffect(() => {
		algorithmsService
			.fetchAlgorithms()
			.then(newAlgorithms => {
				dispatch(setAlgorithms(newAlgorithms))
			})
	}, [algorithmsService])

	return <div>{JSON.stringify(algorithms)}</div>
}

export default AlgorithmList
