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

export function PushdownTransition(props: PushdownTransitionProps) {
    const dispatch = useDispatch()

    const handleClick = useCallback(() => {
        dispatch(algorithmUIActions.openPushdownTransitionDialog(props.index.row, props.index.column, props.index.nthTransition))
    }, [dispatch, props.index])


    return (
        <>
            <Button onClick={handleClick} variant="contained" color="primary" style={{ textTransform: 'none' }}>
                {`${props.transition}`}
            </Button>

        </>
    )
}