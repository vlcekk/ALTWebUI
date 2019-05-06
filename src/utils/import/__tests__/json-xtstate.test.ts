import { data, file } from '../../export/__tests__/json-xtstate.test'
import importData from '../json-xstate'

jest.mock('uuid')

test('expect convert json-xstate to data', () => {
	expect(importData(file)).toEqual({ ...data, finalStates: [] })
})
