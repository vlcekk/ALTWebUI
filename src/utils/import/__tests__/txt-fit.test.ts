import { data, file } from '../../export/__tests__/txt-fit.test'
import importData from '../txt-fit'

jest.mock('uuid')

test('expect convert txt-fit to data', () => {
	expect(importData(file)).toEqual(data)
})
