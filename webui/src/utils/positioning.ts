import Position, {
	round,
	add,
	subtract,
	divideByX,
	multiplyByX,
	toPosition
} from '../interfaces/Position'
import State from '../interfaces/State'
import AlgorithmNode from '../interfaces/AlgorithmNode'
import { paramNodeRadius } from '../components/WebUI/Algorithm/ParamNode'

const FONT_SIZE = 20
const MIN_STATE_SIZE = 20
const BORDER_OFFSET = 4
const OFFSET = 6

/**
 * Get angle between points (start.x, start.y) and (end.x, end.y)
 *
 * @param {Position} start
 * @param {Position} end
 */
export const getAngle = (start: Position, end: Position) =>
	Math.atan2(start.y - end.y, start.x - end.x)
/**
 * Get distance between two points
 *
 * @param {Position} start
 * @param {Position} end
 */
export const getDistance = (start: Position, end: Position) =>
	Math.hypot(end.x - start.x, end.y - start.y)

/**
 * Find the middle position between two positions
 *
 * @param {Position} start
 * @param {Position} end
 * @returns {Position}
 */
export const middlePoint = (start: Position, end: Position): Position =>
	add(start, divideByX(subtract(end, start), 2))

/**
 * Get position on line between start and end positions
 * Position is offset <0, 1>
 *
 * @param {Position} start
 * @param {Position} end
 * @param {number} offset
 * @returns {Position}
 */
export const linePoint = (
	start: Position,
	end: Position,
	offset: number
): Position => {
	const angle = getAngle(start, end)
	const distance = getDistance(start, end)
	const degrees = toPosition(Math.cos(angle), Math.sin(angle))

	return subtract(start, multiplyByX(degrees, distance * offset))
}

/**
 * Get position on a perpendicular line to line between start and end positions from position point
 *  Position is offset by offset * MIN_STATE_SIZE
 *
 * @param {Position} start
 * @param {Position} end
 * @param {Position} point
 * @param {number} offset
 * @returns {Position}
 */
export const curvePoint = (
	start: Position,
	end: Position,
	point: Position,
	offset: number
): Position => {
	const angle = getAngle(start, end)
	const degrees = toPosition(-Math.sin(angle), Math.cos(angle))

	return add(point, multiplyByX(degrees, offset * MIN_STATE_SIZE))
}

/**
 * Gets distance between the center of circle to the edge on an angle
 *
 * @param {number} size
 * @param {number} angle
 * @returns {Position}
 */
export const edgeOffset = (size: number, angle: number): Position => {
	const actualSize = Math.max(size, MIN_STATE_SIZE)
	const degrees = toPosition(Math.cos(angle), Math.sin(angle))
	return multiplyByX(degrees, actualSize + BORDER_OFFSET)
}

export interface EdgePoints {
	fromPoint: Position
	toPoint: Position
}

/**
 * Gets points on start and end states that start on their edges and are on line with shortest distance possible
 *
 * @param {State} startState
 * @param {State} endState
 * @returns {EdgePoints}
 */
export const getEdgePoints = (
	startState: State,
	endState: State
): EdgePoints => {
	const startPoint = startState.position
	const endPoint = endState.position

	const angle = getAngle(startPoint, endPoint)

	// Change the points from center to the edges
	const from = subtract(startPoint, edgeOffset(startState.size, angle))
	const to = add(endPoint, edgeOffset(endState.size, angle))

	return {
		fromPoint: round(from),
		toPoint: round(to)
	}
}

/**
 * Gets points on start state and cursor position that start on state edge and are on line with shortest distance possible
 *
 * @param {State} startState
 * @param {Position} cursor
 * @returns {EdgePoints}
 */
export const getEdgePointsCursor = (
	state: State,
	cursor: Position
): EdgePoints => {
	const startPoint = state.position

	const angle = getAngle(startPoint, cursor)

	return {
		fromPoint: round(subtract(startPoint, edgeOffset(state.size, angle))),
		toPoint: round(cursor)
	}
}

export const cursorPositionOnCanvas = (
	canvas: SVGSVGElement,
	clientX: number,
	clientY: number
): Position => {
	const point = canvas.createSVGPoint()

	point.x = clientX
	point.y = clientY

	return point.matrixTransform(canvas.getScreenCTM()?.inverse())
}

export const inputParamNodePosition = (
	node: AlgorithmNode,
	paramIndex: number
): Position => {
	const y = node.position.y - node.height / 2

	return round({
		x: node.position.x - node.width / 2,
		y: y + ((paramIndex + 1) * node.height) / (node.params.length + 1)
	})
}

export const outputParamNodePosition = (node: AlgorithmNode): Position =>
	round({
		x: node.position.x + node.width / 2,
		y: node.position.y
	})

export const multipleOutputParamNodePosition = (
	node: AlgorithmNode,
	paramIndex: number
): Position => {
	const y = node.position.y - node.height / 2

	return round({
		x: node.position.x + node.width / 2,
		y: y + ((paramIndex + 1) * node.height) / (node.outputParams!.length + 1)
	})
}

export const inputParamNodePointsCursor = (
	paramIndex: number,
	node: AlgorithmNode,
	cursor: Position
): EdgePoints => {
	const toPoint = inputParamNodePosition(node, paramIndex)
	toPoint.x -= paramNodeRadius

	return ({
		fromPoint: round(cursor),
		toPoint
	})
}

export const outputParamNodePointsCursor = (
	node: AlgorithmNode,
	cursor: Position
): EdgePoints => {
	const fromPoint = outputParamNodePosition(node)
	fromPoint.x += paramNodeRadius

	return {
		fromPoint,
		toPoint: round(cursor)
	}
}

export const multipleOutputParamNodePointsCursor = (
	paramIndex: number,
	node: AlgorithmNode,
	cursor: Position
): EdgePoints => {
	const fromPoint = multipleOutputParamNodePosition(node, paramIndex)
	fromPoint.x += paramNodeRadius

	return {
		fromPoint,
		toPoint: round(cursor)
	}
}

/**
 * Calculates y position of line from multiline text depending on the number lines of the text
 * - using half of the height as offset to center the text in the middle of the object
 * @param row
 * @param linesLength
 */
export const lineOffset = (
	row: number,
	linesLength: number
): number => {
	return row * FONT_SIZE - ((linesLength - 1) * FONT_SIZE) / 2 + OFFSET
}
