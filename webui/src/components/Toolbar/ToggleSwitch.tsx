//TODO cleanup

import * as React from 'react'

import IconButton from '@material-ui/core/IconButton'
import Tooltip from '@material-ui/core/Tooltip'
import { makeStyles } from '@material-ui/styles'

import Switch from '@material-ui/core/Switch';
import FormControlLabel from '@material-ui/core/FormControlLabel';

type HandlerKey = 'onMouseDown' | 'onClick'
type Handler = {
    [key in HandlerKey]?: (e: React.MouseEvent<HTMLButtonElement>) => void
}

export interface Props {
    /** Tooltip text */
    label: string
    checked?: boolean
    isDisabled?: boolean
    /** Triggered on event */
    onAction?: (e: React.MouseEvent<HTMLButtonElement>) => void
    /** What event gets triggered */
    event?: 'onClick' | 'onMouseDown'
    className?: string
}

const useStyles = makeStyles({
    root: {
        padding: 8
    }
})

/**
 * Toolbar base button
 *
 * @param {Props} props
 * @returns
 */
const ToggleSwitch = (props: Props) => {
    const { label, onAction, event, className, isDisabled, checked } = props
    const classes = useStyles()

    const handleAction = React.useCallback(
        (e: React.MouseEvent<HTMLButtonElement>) => {
            e.stopPropagation()
            e.preventDefault()
            if (onAction) {
                onAction(e)
            }
        },
        [onAction]
    )

    // Assign the right event handler
    const handler: Handler = {
        [event === 'onMouseDown' ? 'onMouseDown' : 'onClick']: handleAction
    }

    const customClassName = className + ' ' + classes.root
    return (
        <FormControlLabel
            control={
                <Switch checked={checked} {...handler}/>
            }
            label={label}
        />
    )
}

export default ToggleSwitch