import { Algorithm, Overload } from 'interfaces/Algorithms'
import { DocsFilter, NameFilter, ParamFilter, ReturnValueFilter } from 'interfaces/Filter'
import { filterAlgorithms, filterAll, filterCategory } from 'utils/filtering'

const overload: Overload =
    {
        "params": [
            {
                "name": "param1",
                "type": "regexp"
            },
            {
                "name": "param2",
                "type": "automaton"
            }
        ],
        "resultType": "string",
        "docs": "veniam STR"
    }

const algorithms: Algorithm[] = [
    {
        "name": "togrammar",
        "templateParams": [ ],
        "overloads": [
            {
                "params": [
                    {
                        "name": "automaton",
                        "type": "automaton"
                    }
                ],
                "resultType": "grammar::LeftRG",
                "docs": "fugiat"
            },
            {
                "params": [
                    {
                        "name": "grammar",
                        "type": "grammar::LeftRG"
                    },
                    {
                        "name": "automaton",
                        "type": "automaton::DFA"
                    },
                    {
                        "name": "grammar",
                        "type": "grammar::LeftRG"
                    }
                ],
                "resultType": "string",
                "docs": "eiusmod"
            },
            {
                "params": [
                    {
                        "name": "grammar",
                        "type": "string"
                    },
                    {
                        "name": "automaton",
                        "type": "string"
                    }
                ],
                "resultType": "regexp",
                "docs": "elit"
            }
        ]
    },
    {
        "name": "determinize",
        "templateParams": [],
        "overloads": [
            {
                "params": [
                    {
                        "name": "grammar",
                        "type": "regexp"
                    },
                    {
                        "name": "grammar",
                        "type": "grammar::LeftRG"
                    }
                ],
                "resultType": "regexp",
                "docs": "dolore"
            }
        ]
    }
]

test('filter params in overload', () => {
    const filters = []
    filters.push(new ParamFilter())

    expect(filterAll(overload, filters, 'AUTOMATON')).toEqual(true)
    expect(filterAll(overload, filters, 'Gramm')).toEqual(false)
})

test('filter docs in overload', () => {
    const filters = []
    filters.push(new DocsFilter())

    expect(filterAll(overload, filters, 'str')).toEqual(true)
    expect(filterAll(overload, filters, 'string')).toEqual(false)
})

test('filter return value in overload', () => {
    const filters = []
    filters.push(new ReturnValueFilter())

    expect(filterAll(overload, filters, 'ing')).toEqual(true)
    expect(filterAll(overload, filters, 'grammar')).toEqual(false)
})

test('filter name in overload', () => {
    const filters = []
    filters.push(new NameFilter())

    //always returns true for name filter
    expect(filterAll(overload, filters, 'foo')).toEqual(true)
})

test('filter all in overload', () => {
    const filters = []
    filters.push(new ReturnValueFilter(), new DocsFilter(), new ParamFilter())

    expect(filterAll(overload, filters, 'string')).toEqual(true)
    expect(filterAll(overload, filters, 'ven')).toEqual(true)
    expect(filterAll(overload, filters, 'regex')).toEqual(true)
})

test('filter category by name', () => {
    const category = 'ToGrammar'

    expect(filterCategory(category, 'GRAM')).toEqual(true)
    expect(filterCategory(category, 'automat')).toEqual(false)
})

test('filter algorithms oveloads by return value', () => {
    const filters = []
    filters.push(new ReturnValueFilter())

    expect(filterAlgorithms(algorithms, filters, 'grammar')).toEqual(true)
    expect(filterAlgorithms(algorithms, filters, 'foo')).toEqual(false)
})

test('filter algorithms oveloads by name', () => {
    const filters = []
    filters.push(new NameFilter())

    //shouldn't filter name
    expect(filterAlgorithms(algorithms, filters, 'determinize')).toEqual(false)
})

test('filter algorithms overloads by parameter', () => {
    const filters = []
    filters.push(new ParamFilter())

    expect(filterAlgorithms(algorithms, filters, 'automaton::DFA')).toEqual(true)
})