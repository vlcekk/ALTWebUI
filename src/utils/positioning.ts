import Position, { round } from '../interfaces/Position'
import State from '../interfaces/State'

export const angle = (start: Position, end: Position) =>
	Math.atan2(start.y - end.y, start.x - end.x)
export const getDistance = (start: Position, end: Position) =>
	Math.hypot(end.x - start.x, end.y - start.y)

export const middlePoint = (start: Position, end: Position): Position => ({
	x: start.x + (end.x - start.x) / 2,
	y: start.y + (end.y - start.y) / 2
})

export const linePoint = (
	start: Position,
	end: Position,
	offset: number
): Position => {
	const lineAngle = angle(start, end)
	const distance = getDistance(start, end)

	return {
		x: start.x - Math.cos(lineAngle) * distance * offset,
		y: start.y - Math.sin(lineAngle) * distance * offset
	}
}

export const curvePoint = (
	start: Position,
	end: Position,
	point: Position,
	offset: number
): Position => {
	const lineAngle = angle(start, end)

	return {
		x: point.x + -Math.sin(lineAngle) * offset * 20,
		y: point.y + Math.cos(lineAngle) * offset * 20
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

const rectCenter = (position: Position, size: number): Position => ({
	x: position.x + size / 2,
	y: position.y + size / 2
})

const rectEdgeDistance = (size: number, angle: number) =>
	Math.min(
		Math.abs(size / 2 / Math.cos(angle)),
		Math.abs(size / 2 / Math.sin(angle))
	)

function rectEdgeOffset(size: number, angle: number) {
	let distance = rectEdgeDistance(size, angle)

	if (isNaN(distance)) distance = 0

	return {
		x: Math.round(Math.cos(angle) * distance),
		y: Math.round(Math.sin(angle) * distance)
	}
}

function circEdgeOffset(size: number, angle: number) {
	//FIXME: Maybe share the min size const
	return {
		x: (4 + Math.max(size, 18)) * Math.cos(angle),
		y: (4 + Math.max(size, 18)) * Math.sin(angle)
	}
}

interface EdgePoints {
	fromPoint: Position
	toPoint: Position
}

export function getEdgePoints(startState: State, endState: State): EdgePoints {
	// const startPoint = rectCenter(startState.position, startState.size)
	// const endPoint = rectCenter(endState.position, endState.size)
	const startPoint = startState.position
	const endPoint = endState.position

	const angl = angle(startPoint, endPoint)

	return {
		fromPoint: round(
			substractOffset(startPoint, circEdgeOffset(startState.size, angl))
		),
		toPoint: round(addOffset(endPoint, circEdgeOffset(endState.size, angl)))
	}
}

export function getEdgePointsCursor(
	state: State,
	cursor: Position
): EdgePoints {
	// const startPoint = rectCenter(state.position, state.size)
	const startPoint = state.position

	const angl = angle(startPoint, cursor)

	return {
		fromPoint: round(
			substractOffset(startPoint, circEdgeOffset(state.size, angl))
		),
		toPoint: round(cursor)
	}
}
