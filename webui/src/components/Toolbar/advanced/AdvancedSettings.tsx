import React, { useCallback } from 'react'
import { useSelector, useDispatch } from 'react-redux'
import { ReduxState } from '../../../reducers'
import { Dialog, DialogContent, DialogTitle } from "@material-ui/core";
import { Button } from "@material-ui/core";
import { algorithmUIActions } from '../../../reducers/algorithmUI'
import ToggleSwitch from '../../Toolbar/ToggleSwitch'



export const AdvancedSettings = () => {
    const dispatch = useDispatch()
    const { showAdvancedSettings } = useSelector((state: ReduxState) => ({
        showAdvancedSettings: state.algorithmUI.showAdvancedSettings
    }))

    const { invertZoom } = useSelector((state: ReduxState) => ({
        invertZoom: state.algorithmUI.invertZoom
    }))

    const handleClose = useCallback(() => {
        dispatch(algorithmUIActions.toggleAdvancedSettings())
    }, [dispatch])

    const handleInvertZoom = useCallback(() => {
        dispatch(algorithmUIActions.toggleInvertZoom())
    }, [dispatch])

    if (!showAdvancedSettings) return null

    return (

        <>
            <Dialog open={showAdvancedSettings} aria-labelledby="advanced-dialog-title">
                <DialogTitle id="advanced-dialog-title">Advanced Settings</DialogTitle>
                <DialogContent>
                    <ToggleSwitch checked={invertZoom} onAction={handleInvertZoom} label="Change zoom direction" />
                </DialogContent>
                <Button onClick={handleClose} color="primary">
                    Close
                </Button>
            </Dialog>
        </>

    )
}
