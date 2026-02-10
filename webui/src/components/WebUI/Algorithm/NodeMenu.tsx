import { Button } from '@material-ui/core'
import React from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { ReduxState } from 'reducers'
import { NodeMenuElement } from './NodeMenuElement'


export const NodeMenu = () => {
    const dispatch = useDispatch()

    const { nodeMenu } = useSelector((state: ReduxState) => ({
        nodeMenu: state.algorithmCanvas.nodeMenu
    }))

    if(!nodeMenu.open) return null
    return (
        <NodeMenuElement position={nodeMenu.position} />
    )
}

export default NodeMenu