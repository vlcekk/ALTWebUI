import { Dialog, DialogContent, DialogTitle, IconButton, Typography, TextField, Button, DialogActions } from '@material-ui/core'
import CloseIcon from '@material-ui/icons/Close'
import { useSelector } from 'react-redux'
import { ReduxState } from 'reducers'
import { useCallback, useState, useEffect } from 'react'
import { algorithmUIActions } from 'reducers/algorithmUI'
import { useDispatch } from 'react-redux'
import { Row } from 'interfaces/TableRow'
import { EPSILON_CHAR } from 'interfaces/Automaton'


interface PushdownTransitionDialogProps {
    table: () => Row[]
    symbols: () => string[]
    onTransitionChange: (row: number, column: number, value: string) => void
}

//TODO disable save button if toState is empty or contains invalid characters

export default function PushdownTransitionDialog(props: PushdownTransitionDialogProps) {

    const dispatch = useDispatch()

    const { open, rowIndex, columnIndex, nthTransition } = useSelector(
        (state: ReduxState) => ({
            open: state.algorithmUI.pushdownTransitionDialog.open,
            rowIndex: state.algorithmUI.pushdownTransitionDialog.rowIndex,
            columnIndex: state.algorithmUI.pushdownTransitionDialog.columnIndex,
            nthTransition: state.algorithmUI.pushdownTransitionDialog.nthTransition,
        })
    )

    const [toState, setToState] = useState('')
    const [pop, setPop] = useState('')
    const [push, setPush] = useState('')

    useEffect(() => {
        if (open && rowIndex >= 0 && columnIndex >= 0 && nthTransition >= 0) {
            const cell = props.table()[rowIndex]?.transitions[columnIndex] || []
            const currentTransition = cell[nthTransition] || ''
            const match = currentTransition.match(/^([^\/]+)\/([^\/]*)\/([^\/]*)\/$/)
            if (match) {
                setToState(match[1])
                //TODO mozna propsat epsilon jako #E
                setPop(match[2] === EPSILON_CHAR ? '' : match[2])
                setPush(match[3] === EPSILON_CHAR ? '' : match[3])
            } else {
                setToState(currentTransition)
                setPop('')
                setPush('')
            }
        }
    }, [open, rowIndex, columnIndex, nthTransition, props.table])

    const handleClose = useCallback(() => {
        dispatch(algorithmUIActions.closePushdownTransitionDialog())
    }, [dispatch])

    const handleSave = useCallback(() => {
        const popStr = pop || EPSILON_CHAR
        const pushStr = push || EPSILON_CHAR
        const newTransition = `${toState}/${popStr}/${pushStr}/`
        const cell = props.table()[rowIndex]?.transitions[columnIndex] || []
        const newCell = [...cell]
        if (nthTransition < newCell.length) {
            newCell[nthTransition] = newTransition
        } else {
            newCell.push(newTransition)
        }
        const joined = newCell.filter(Boolean).join('|')
        props.onTransitionChange(rowIndex, columnIndex, joined)
        handleClose()
    }, [toState, pop, push, rowIndex, columnIndex, nthTransition, props, handleClose])

    return (
        <Dialog open={open} onClose={handleClose}>
            <DialogTitle disableTypography>
                <Typography component="span" variant="h6">Edit Transition</Typography>
                <IconButton onClick={handleClose} >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent>
                <TextField
                    label="To State"
                    value={toState}
                    onChange={(e) => setToState(e.target.value)}
                    fullWidth
                    margin="normal"
                />
                <TextField
                    label="Pop Symbols"
                    value={pop}
                    onChange={(e) => setPop(e.target.value)}
                    fullWidth
                    margin="normal"
                    placeholder="Leave empty for epsilon"
                />
                <TextField
                    label="Push Symbols"
                    value={push}
                    onChange={(e) => setPush(e.target.value)}
                    fullWidth
                    margin="normal"
                    placeholder="Leave empty for epsilon"
                />
            </DialogContent>
            <DialogActions>
                <Button onClick={handleClose} color="primary">
                    Cancel
                </Button>
                <Button onClick={handleSave} color="primary">
                    Save
                </Button>
            </DialogActions>
        </Dialog>
    )


}