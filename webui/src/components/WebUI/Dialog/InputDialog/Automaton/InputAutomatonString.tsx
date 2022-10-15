import {
    makeStyles,
    TextField,
} from '@material-ui/core'

const useStyles = makeStyles({
    textField: {
        width: '100%'
    },
})

export function InputAutomatonString({ value, onChange } : { value: string, onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void }) {
    const classes = useStyles()

	return (
		<TextField
			className={classes.textField}
			variant='filled'
			multiline
			value={value}
			onChange={onChange}
		/>
	)
}
