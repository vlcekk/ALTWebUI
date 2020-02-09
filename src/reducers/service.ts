import config from '../config.json'
import AlgorithmService, {
	IAlgorithmService
} from '../service/AlgorithmsService'
import { Algorithms } from '../interfaces/Algorithms'
import { createAction, ActionsUnion } from '../utils/redux'


export interface ServiceState {
	algorithmsService: IAlgorithmService
	algorithms?: Algorithms
}

export const initialServiceState: ServiceState = {
	algorithmsService: new AlgorithmService(config.apiUrl),
	algorithms: undefined
}

export const serviceActions = {
	setAlgorithms: (algorithms: Algorithms) =>
		createAction('setAlgorithms', algorithms)
}

export type ServiceAction = ActionsUnion<typeof serviceActions>

export const serviceReducer = (
	state: ServiceState = initialServiceState,
	action: ServiceAction
) => {
	switch (action.type) {
		case 'setAlgorithms':
			return {
				...state,
				algorithms: action.payload
      }
    
      default: return state
	}
}
