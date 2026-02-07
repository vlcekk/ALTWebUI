import { Button, Dialog, DialogContent, DialogTitle, IconButton, Typography, TextField } from "@material-ui/core"
import { useDispatch, useSelector } from "react-redux"
import { ReduxState, Actions } from "reducers"
import { makeStyles } from "@material-ui/core/styles"
import { Close as CloseIcon } from "@material-ui/icons"
import { useState, useEffect } from "react"

const { closeEditOutputDialog, setOutputNodeName } = Actions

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

export const OutputEditDialog = () => {
    const dispatch = useDispatch()

    const [name, setName] = useState('')

    const { open, editedNodeId, currentNodeName } = useSelector(
        (state: ReduxState) => ({
            open: state.algorithmUI.outputEditDialog.open,
            editedNodeId: state.algorithmUI.outputEditDialog.editedNodeId,
            currentNodeName: state.algorithmData.present.nodes.get(state.algorithmUI.outputEditDialog.editedNodeId)?.name ?? '',
        })
    )


    useEffect(() => {
        if (open) {
            setName(currentNodeName)
        }
    }, [open, currentNodeName])


    const classes = useStyles()

    const handleCloseOutputEditDialog = () => {
        dispatch(closeEditOutputDialog())
    }

    const handleSaveOutputNodeName = () => {
        if (name.trim() && editedNodeId) {
            dispatch(setOutputNodeName(editedNodeId, name))
            handleCloseOutputEditDialog()
        }
    }

    return (
        <>
            <Dialog
                open={open}
                aria-labelledby="output-edit-dialog-title"
                onKeyDown={(e) => e.stopPropagation()}
                onKeyUp={(e) => e.stopPropagation()}
            >
                <DialogTitle disableTypography id="output-edit-dialog-title" className={classes.dialogTitle}>
                    <Typography variant="h6">
                        Rename output node
                    </Typography>

                    <IconButton onClick={handleCloseOutputEditDialog}>
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent>
                    <TextField autoFocus fullWidth label="Name" value={name} onChange={e => setName(e.target.value)} required />
                </DialogContent>
                <Button onClick={handleSaveOutputNodeName} color="primary">
                    Save
                </Button>
            </Dialog>
        </>
    )
}