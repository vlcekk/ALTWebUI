import { Divider, List } from '@material-ui/core'
import Popover from '@material-ui/core/Popover'
import * as React from 'react'
import Typography from '@material-ui/core/Typography'
import { createParam } from 'components/WebUI//Toolbar/AlgorithmList/OverloadListItem'
import { Param } from 'components/WebUI/Toolbar/AlgorithmList/Param'
import { Doxygen } from 'components/WebUI/Toolbar/AlgorithmList/Doxygen'
import AlgorithmNode from 'interfaces/AlgorithmNode'
import { makeStyles } from '@material-ui/styles'
import { Theme } from '@material-ui/core/styles'
import { Info } from '@material-ui/icons'
import { SVGButton } from 'components/WebUI/SVGButton'

const useStyles = makeStyles((theme: Theme) => ({
    typography: {
        padding: theme.spacing(2),
    }
}))

interface DocsPopoverProps {
    data: AlgorithmNode
    x: number
    y: number
}

export const DocsPopover = (props: DocsPopoverProps) => {
    const classes = useStyles()
    const { data, x, y } = props
    const [anchorEl, setAnchorEl] = React.useState<SVGGElement | null>(null)
    const open = Boolean(anchorEl)
    const id = open ? 'popover_' + data.id : undefined

    const handleClick = (event: React.MouseEvent<SVGGElement>) => {
        setAnchorEl(event.currentTarget)
    }

    const handleClose = () => {
        setAnchorEl(null)
    }

    let nameTitle = <Typography variant="subtitle2">
        {data.name}
    </Typography>

    let templateParamsTitles = data.templateParams.map(param =>
        <Typography variant="body2">
            {param}
        </Typography>
    )

    let params =
        <List>
            {data.params.map((param, paramIndex) => createParam(param, paramIndex + 1))}
            <Param
                type={data.resultType}
                order="return"
            />
        </List>

    let docs = data.docs ? <Doxygen docstring={data.docs || ''} /> : ''

    return (
        <React.Fragment>
            <SVGButton
                x={x}
                y={y}
                onClick={handleClick}
                icon={Info}
            />,
            <Popover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'center',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'center',
                }}>
                <div className={classes.typography}>
                    {nameTitle}
                    {templateParamsTitles}
                    <Divider/>
                    {params}
                    {docs}
                </div>
            </Popover>
        </React.Fragment>
    )
}