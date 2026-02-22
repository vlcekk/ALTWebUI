import { Button } from '@material-ui/core'
import React, { useMemo } from 'react'
import { batch, useSelector, useDispatch } from 'react-redux'
import { Actions, ReduxState } from 'reducers'
import { NodeMenuElement } from './NodeMenuElement'
import { add, toPosition } from 'interfaces/Position'


const { updateGhostNode, setBuildNode, deleteNode, connectOutputs } = Actions

export const NodeMenu = () => {
    const dispatch = useDispatch()

    const { nodeMenu, nodes } = useSelector(
        (state: ReduxState) => ({
            nodeMenu: state.algorithmCanvas.nodeMenu,
            nodes: state.algorithmData.present.nodes
        })
    )

    const handleCopy = React.useCallback(() => {
        if (!nodeMenu.id || !nodes.get(nodeMenu.id)) return
        const node = nodes.get(nodeMenu.id)!

        batch(() => {
            dispatch(
                updateGhostNode({
                    name: node.name,
                    nodeType: node.nodeType,
                    params: node.params,
                    outputParams: node.outputParams,
                    resultType: node.resultType,
                    value: node.value,
                    height: node.height,
                    width: node.width,
                    templateParams: node.templateParams,
                    docs: node.docs,
                    overloads: node.overloads,
                })
            )
            dispatch(setBuildNode(true))
        })
    },
        [dispatch, nodeMenu.id, nodes]
    )

    const handleDelete = React.useCallback(() => {
        if (!nodeMenu.id) return
        dispatch(deleteNode(nodeMenu.id))
    }, [dispatch, nodeMenu.id])



    const handleConnectOutputs = React.useCallback(() => {
        if (!nodeMenu.id) return

        dispatch(connectOutputs(nodeMenu.id))

    }, [dispatch, nodeMenu.id])


    const nodeType = nodeMenu.id ? nodes.get(nodeMenu.id)?.nodeType : null;

    if (!nodeMenu.open) return null
    return (
        <>
            <NodeMenuElement position={nodeMenu.position} name="Duplicate" onClick={handleCopy} />
            <NodeMenuElement position={add(nodeMenu.position, toPosition(0, 40))} name="Delete" onClick={handleDelete} />
            {nodeType === "subCanvas" && <NodeMenuElement position={add(nodeMenu.position, toPosition(0, 80))} name="Connect outputs" onClick={handleConnectOutputs} />}
        </>
    )
}

export default NodeMenu