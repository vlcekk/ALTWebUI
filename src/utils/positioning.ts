import Position from '../interfaces/Position'
import Size from '../interfaces/Size'
import State from '../interfaces/State'

const angle = (start: Position, end: Position) =>
	Math.atan2(start.y - end.y, start.x - end.x)

export const middlePoint = (start: Position, end: Position): Position => ({
	x: start.x + (end.x - start.x) / 2,
	y: start.y + (end.y - start.y) / 2
})

export const curvePoint = (
	start: Position,
	end: Position,
	offset: number
): Position => {
	const middle = middlePoint(start, end)
	const lineAngle = angle(start, end)

	return {
		x: middle.x + -Math.sin(lineAngle) * offset * 30,
		y: middle.y + Math.cos(lineAngle) * offset * 30
	}
}

const addOffset = (point: Position, offset: Position): Position => ({
	x: point.x + offset.x,
	y: point.y + offset.y
})

const substractOffset = (point: Position, offset: Position): Position => ({
	x: point.x - offset.x,
	y: point.y - offset.y
})

const rectCenter = (position: Position, size: Size): Position => ({
	x: position.x + size.width / 2,
	y: position.y + size.height / 2
})

const rectEdgeDistance = (size: Size, angle: number) =>
	Math.min(
		Math.abs(size.width / 2 / Math.cos(angle)),
		Math.abs(size.height / 2 / Math.sin(angle))
	)

function rectEdgeOffset(size: Size, angle: number) {
	let distance = rectEdgeDistance(size, angle)

	if (isNaN(distance)) distance = 0

	return {
		x: Math.round(Math.cos(angle) * distance),
		y: Math.round(Math.sin(angle) * distance)
	}
}

interface EdgePoints {
	startPoint: Position
	endPoint: Position
}

export function getEdgePoints(startState: State, endState: State): EdgePoints {
	const startPoint = rectCenter(startState.position, startState.size)
	const endPoint = rectCenter(endState.position, endState.size)

	const angl = angle(startPoint, endPoint)

	return {
		startPoint: substractOffset(
			startPoint,
			rectEdgeOffset(startState.size, angl)
		),
		endPoint: addOffset(endPoint, rectEdgeOffset(endState.size, angl))
	}
}

export function getEdgePointsCursor(
	state: State,
	cursor: Position
): EdgePoints {
	const startPoint = rectCenter(state.position, state.size)

	const angl = angle(startPoint, cursor)

	return {
		startPoint: substractOffset(
			startPoint,
			rectEdgeOffset(state.size, angl)
		),
		endPoint: cursor
	}
}
