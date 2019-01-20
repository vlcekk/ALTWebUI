import Position from '../interfaces/Position'
import State from '../interfaces/State'

function getMiddlePoint(state: State): Position {
	return {
		x: state.position.x + state.size.width / 2,
		y: state.position.y + state.size.height / 2
	}
}

function getAngle(startPoint: Position, endPoint: Position) {
	return Math.atan2(startPoint.y - endPoint.y, startPoint.x - endPoint.x)
}

function getEdgeDistance(state: State, angle: number) {
	return Math.min(
		Math.abs(state.size.width / 2 / Math.cos(angle)),
		Math.abs(state.size.height / 2 / Math.sin(angle))
	)
}

function getEdgeOffset(state: State, angle: number) {
	const distance = getEdgeDistance(state, angle)

	return {
		x: Math.round(Math.cos(angle) * distance),
		y: Math.round(Math.sin(angle) * distance)
	}
}

function addOffset(point: Position, offset: Position): Position {
	return {
		x: point.x + offset.x,
		y: point.y + offset.y
	}
}

function substractOffset(point: Position, offset: Position): Position {
	return {
		x: point.x - offset.x,
		y: point.y - offset.y
	}
}

interface EdgePoints {
	startPoint: Position
	endPoint: Position
}

export function getEdgePoints(startState: State, endState: State): EdgePoints {
	const startPoint = getMiddlePoint(startState)
	const endPoint = getMiddlePoint(endState)

	const angle = getAngle(startPoint, endPoint)

	return {
		startPoint: substractOffset(
			startPoint,
			getEdgeOffset(startState, angle)
		),
		endPoint: addOffset(endPoint, getEdgeOffset(endState, angle))
	}
}

export function getEdgePointsCursor(
	startState: State,
	cursor: Position
): EdgePoints {
	const startPoint = getMiddlePoint(startState)

	const angle = getAngle(startPoint, cursor)

	return {
		startPoint: substractOffset(
			startPoint,
			getEdgeOffset(startState, angle)
		),
		endPoint: cursor
	}
}
