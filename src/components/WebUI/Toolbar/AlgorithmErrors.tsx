import React from 'react'
import { useSelector } from 'react-redux'
import { ReduxState } from '../../../reducers'
import Error from '../../Statemaker/StatemakerError'

export const AlgorithmErrors = () => {
  const { errors } = useSelector((state: ReduxState) => ({
    errors: state.algorithmToolbar.errors
  }))
  
  if (errors.length === 0) return null
  
  return <Error errors={errors} />
}