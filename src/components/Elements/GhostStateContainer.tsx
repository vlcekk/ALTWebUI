import * as React from 'react'
import { connect, MapStateToProps, MapDispatchToProps } from 'react-redux'
import { bindActionCreators } from 'redux'

import CursorContext from '../../hooks/CursorContext'
import useDrag from '../../hooks/useDrag'
import Position from '../../interfaces/Position'
import IState, { StateType } from '../../interfaces/State'
import { Actions as CanvasActions } from '../../state/canvas'
import { Actions as DataActions } from '../../state/data'
import { Actions as ToolbarActions } from '../../state/toolbar'

import { State as ReduxState } from '../../reducers'
import State from './State'

const { updateGhostState, useStateNameId } = CanvasActions
const { addState } = DataActions
const { setBuildState } = ToolbarActions

interface Props {}
interface StateProps {
	show: boolean
	type: StateType
	data: IState
}
interface DispatchProps {
	updateGhostState: typeof updateGhostState
	useStateNameId: typeof useStateNameId
	addState: typeof addState
	setBuildState: typeof setBuildState
}

function GhostStateContainer(props: Props & StateProps & DispatchProps) {
	const { position: cursor, offset, scale } = React.useContext(CursorContext)
	const [isDragging, _] = useDrag()
	const [isMoving, setMoving] = React.useState(false)

	const {
		show,
		data,
		type,
		updateGhostState,
		addState,
		useStateNameId,
		setBuildState
	} = props

	if (!show || !data) return null

	const textRef = React.createRef<SVGTextElement>()

	React.useLayoutEffect(() => {
		const position: Position = {
			x: (1 / scale) * (cursor.x - offset.x),
			y: (1 / scale) * (cursor.y - offset.y)
		}
		updateGhostState({ position })
	}, [isDragging, cursor, isMoving])

	React.useLayoutEffect(() => {
		if (textRef.current) {
			const rect = textRef.current.getBoundingClientRect()
			let size = rect.width > rect.height ? rect.width : rect.height
			size = size / 2
			updateGhostState({ size })
		}
	}, [data.name, textRef.current])

	function handleMouseMove(e: React.MouseEvent<SVGCircleElement>) {
		e.preventDefault()
		if (isDragging) {
			setMoving(true)
		}
	}

	function handleMouseUp(e: React.MouseEvent<SVGCircleElement>) {
		addState(
			{
				name: data.name,
				position: data.position,
				size: data.size
			},
			type
		)

		useStateNameId()
		setBuildState(false)
	}

	return (
		<State
			data={data}
			isInitial={type === 'initial'}
			isFinal={type === 'final'}
			onMouseMove={handleMouseMove}
			onMouseUp={handleMouseUp}
		/>
	)
}

const mapStateToProps: MapStateToProps<
	StateProps,
	Props,
	ReduxState
> = state => {
	return {
		show: state.toolbar.buildState,
		data: state.canvas.ghostState,
		type: state.toolbar.buildStateType || 'default'
	}
}

const mapDispatchToProps: MapDispatchToProps<DispatchProps, Props> = dispatch =>
	bindActionCreators(
		{
			updateGhostState,
			useStateNameId,
			addState,
			setBuildState
		},
		dispatch
	)

export default connect(
	mapStateToProps,
	mapDispatchToProps
)(GhostStateContainer)
