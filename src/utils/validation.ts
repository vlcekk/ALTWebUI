export const hasProperty = (obj: Object, p: string) =>
	obj.hasOwnProperty(p) ? [] : ['Missing property: ' + p]

export const hasProperties = (props: string[]) => (obj: Object) =>
	props.reduce<string[]>((acc, p) => [...acc, ...hasProperty(obj, p)], [])

export const unidentKeys = (keys: string[]) => (obj: Object) =>
	Object.keys(obj)
		.filter(k => !keys.includes(k))
		.map(k => 'Unidentified key: ' + k)

export const validateType = <T>(value: T, types: string[]) =>
	types.reduce<boolean>((a, t) => a || typeof value === t, false)
		? []
		: [value + ' is not ' + types.join(' or ')]

export const validateTypes = (types: string[]) => <T>(values: T[]) =>
	values.reduce<string[]>((acc, v) => [...acc, ...validateType(v, types)], [])

export const validateTypesName = validateTypes(['string', 'number'])
export const validateTypesData = validateTypes(['object'])

type Getter = (prop: Object) => Object | string[]
type Validate = (data: any) => string[]
export const validateProp = (data: any[], getter: Getter, validate: Validate) =>
	data.reduce<string[]>(
		(acc, prop) => [...acc, ...validate(getter(prop))],
		[]
	)

const hasLength = (arr: any[], length: number, err: string) =>
	arr.length === length ? [] : [`${err}: length error (not ${length})`]

const isChildrenString = (arr: any[], err: string) =>
	arr.reduce((acc, curr) => acc && typeof curr === 'string', true)
		? []
		: [`${err}: type error (not string)`]

export const validateStringArr = (err: string) => (
	arr: string[][],
	length: number
) =>
	arr.reduce<string[]>(
		(acc, curr, id) => [
			...acc,
			...hasLength(curr, length, err + ' ' + id),
			...isChildrenString(curr, err + ' ' + id)
		],
		[]
	)

export const existsInArr = (arr: string[], err: string) => (data: string[]) =>
	arr.reduce<string[]>(
		(acc, curr) =>
			data.includes(curr)
				? acc
				: [...acc, err + " doesn't exist - " + curr],
		[]
	)

export const hasEmptyString = (arr: string[], err: string) =>
	arr.reduce<string[]>(
		(acc, curr) =>
			curr === '' ? [...acc, err + " can't be empty string"] : acc,
		[]
	)
