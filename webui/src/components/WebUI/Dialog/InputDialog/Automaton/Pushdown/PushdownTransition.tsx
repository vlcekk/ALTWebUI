import Button from '@material-ui/core/Button';
import Tooltip from '@material-ui/core/Tooltip';


interface PushdownTransitionProps {
    transition: string;
}

export function PushdownTransition(props: PushdownTransitionProps) {
    return (
        <>
            <Button variant="contained" color="primary" style={{ textTransform: 'none' }}>
                {`To: ${props.transition}, Push: ${props.transition}, Pop: ${props.transition}`}
            </Button>

        </>
    )
}