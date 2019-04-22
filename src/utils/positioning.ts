import Position, {
	round,
	add,
	addX,
	substract,
	divideByX,
	multiplyByX,
	toPosition
} from '../interfaces/Position'
import State from '../interfaces/State'

export const getAngle = (start: Position, end: Position) =>
	Math.atan2(start.y - end.y, start.x - end.x)
export const getDistance = (start: Position, end: Position) =>
	Math.hypot(end.x - start.x, end.y - start.y)

export const middlePoint = (start: Position, end: Position): Position =>
	add(start, divideByX(substract(end, start), 2))

export const linePoint = (
	start: Position,
	end: Position,
	offset: number
): Position => {
	const angle = getAngle(start, end)
	const distance = getDistance(start, end)
	const degrees = toPosition(Math.cos(angle), Math.sin(angle))

	return substract(start, multiplyByX(degrees, distance * offset))
}

export const curvePoint = (
	start: Position,
	end: Position,
	point: Position,
	offset: number
): Position => {
	const SPACER = 20
	const angle = getAngle(start, end)
	const degrees = toPosition(-Math.sin(angle), Math.cos(angle))

	return add(point, multiplyByX(degrees, offset * SPACER))
}

function edgeOffset(size: number, angle: number) {
	const MINSIZE = 18
	const SPACER = 4
	const actualSize = Math.max(size, MINSIZE)
	const degrees = toPosition(Math.cos(angle), Math.sin(angle))
	return multiplyByX(degrees, actualSize + SPACER)
}

interface EdgePoints {
	fromPoint: Position
	toPoint: Position
}

export function getEdgePoints(startState: State, endState: State): EdgePoints {
	const startPoint = startState.position
	const endPoint = endState.position

	const angle = getAngle(startPoint, endPoint)

	const from = substract(startPoint, edgeOffset(startState.size, angle))
	const to = add(endPoint, edgeOffset(endState.size, angle))

	return {
		fromPoint: round(from),
		toPoint: round(to)
	}
}

export function getEdgePointsCursor(
	state: State,
	cursor: Position
): EdgePoints {
	const startPoint = state.position

	const angle = getAngle(startPoint, cursor)

	return {
		fromPoint: round(substract(startPoint, edgeOffset(state.size, angle))),
		toPoint: round(cursor)
	}
}
