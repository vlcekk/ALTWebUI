import React, { useState, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { ReduxState } from 'reducers';
import { useSnackbar } from 'notistack'
import { algorithmUIActions } from '../../../reducers/algorithmUI';
import { subCanvasesActions } from '../../../reducers/subCanvases';
import { Close as CloseIcon } from '@material-ui/icons';

import { Dialog, DialogContent, DialogTitle, IconButton, makeStyles, TextField, Typography } from "@material-ui/core";
import { Button } from "@material-ui/core";


const { addSubCanvas } = subCanvasesActions

const useStyles = makeStyles({
    dialogContent: {
        minWidth: '600px',
        width: '100%',
        height: '100%',
    },
    dialogTitle: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '4px 4px 0px 24px'
    },
    dialogPaper: {
        width: '100%',
        overflow: 'visible'
    },
})


export const SaveSubCanvasDialog = () => {
    const [name, setName] = useState('')
    const [description, setDescription] = useState('')

    const dispatch = useDispatch()
    const { enqueueSnackbar } = useSnackbar()

    const {
        algorithmData,
    } = useSelector((state: ReduxState) => ({
        algorithmData: state.algorithmData.present,
    }))

    const { showSaveSubCanvasDialog } = useSelector((state: ReduxState) => ({
        showSaveSubCanvasDialog: state.algorithmUI.showSaveSubCanvasDialog
    }))

    const handleToggleSaveDialog = useCallback(() => {
        dispatch(algorithmUIActions.toggleSaveDialog())
    }, [dispatch])




    const handleSaveSubcanvas = useCallback(() => {
        dispatch(
            addSubCanvas({
                name: name,
                desc: description,
                graph: algorithmData
            })
        )
        setName('');
        setDescription('');
        dispatch(algorithmUIActions.toggleSaveDialog());
        enqueueSnackbar('Subcanvas saved', { variant: 'success' });
    },
        [dispatch, algorithmData, name, description])


    const classes = useStyles()

    if (!showSaveSubCanvasDialog) return null

    return (
        <>
            <Dialog
                open={showSaveSubCanvasDialog}
                aria-labelledby="save-sub-canvas-dialog-title"
                onKeyDown={(e) => e.stopPropagation()}
                onKeyUp={(e) => e.stopPropagation()}
            >
                <DialogTitle disableTypography id="save-sub-canvas-dialog-title" className={classes.dialogTitle}>
                    <Typography variant="h6">
                        Save Sub Canvas
                    </Typography>

                    <IconButton onClick={handleToggleSaveDialog}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    <TextField autoFocus fullWidth label="Name" value={name} onChange={e => setName(e.target.value)} required />
                    <TextField fullWidth label="Description" value={description} onChange={e => setDescription(e.target.value)} multiline minRows={3} />
                </DialogContent>
                <Button onClick={handleSaveSubcanvas} color="primary">
                    Save
                </Button>
            </Dialog>
        </>
    )

}