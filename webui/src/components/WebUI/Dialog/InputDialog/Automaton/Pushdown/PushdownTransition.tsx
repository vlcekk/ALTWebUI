import Button from '@material-ui/core/Button';
import Tooltip from '@material-ui/core/Tooltip'; //TODO implement
import { useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { algorithmUIActions } from 'reducers/algorithmUI'


interface PushdownTransitionProps {
    transition: string;
    index: {
        row: number;
        column: number;
        nthTransition: number;
    }
}

interface ButtonStyle {
    textTransform: string;
    height: string;
    backgroundColor?: string;
}

export function PushdownTransition(props: PushdownTransitionProps) {
    const dispatch = useDispatch()

    const handleClick = useCallback(() => {
        dispatch(algorithmUIActions.openPushdownTransitionDialog(props.index.row, props.index.column, props.index.nthTransition))
    }, [dispatch, props.index])

    const style: ButtonStyle = {
        textTransform: 'none',
        height: props.transition === "+" && props.index.nthTransition !== 0 ? "1.2em" : "2.5em",
    }
    if (props.transition === "+") {
        style.backgroundColor = "gray"
    }

    return (
        <>
            <Button onClick={handleClick} variant="contained" color="primary" style={style}>
                {`${props.transition}`}
            </Button >

        </>
    )
}