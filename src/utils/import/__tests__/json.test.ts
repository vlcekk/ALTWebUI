import { data, file } from '../../export/__tests__/json.test'
import importData from '../json'

jest.mock('uuid')

test('expect convert json to data', () => {
	expect(importData(file)).toEqual(data)
})
