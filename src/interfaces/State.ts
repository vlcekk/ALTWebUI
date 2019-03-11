import Position from './Position'

export type StateType = 'default' | 'initial' | 'final'

export default interface IState {
	id: string
	name: string
	position: Position
	size: number
}
