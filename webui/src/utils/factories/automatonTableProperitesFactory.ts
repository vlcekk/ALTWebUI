import { Row, splitTransitions, StateType } from "interfaces/TableRow"

export default function automatonTablePropertiesFactory(changed: () => void, symbols: () => string[], table: () => Row[], setSymbols: (value: string[]) => void, setTable: (value: Row[]) => void) {

    const onAddRow = () => {
        const transitions: string[][] = symbols().map((symbols) => [])
        setTable([...table(), {
            type: '',
            name: '',
            transitions: transitions
        }])
    }

    const onSymbolChange = (index: number, value: string) => {
        const data = [...symbols()]
        data[index] = value
        setSymbols(data)
        changed()
    }

    const onStateTypeChange = (index: number, value: StateType) => {
        const data = [...table()]
        data[index].type = value
        setTable(data)
        changed()
    }

    const onAddColumn = () => {
        setSymbols([...symbols(), ''])
        let data = [...table()]
        data = data.map((row) => {
            let newRow = row
            newRow.transitions = [...newRow.transitions, []]
            return newRow
        })
        setTable(data)
        changed()
    }

    const onTransitionChange = (index: number, index2: number, value: string) => {
        const data = [...table()]
        data[index].transitions[index2] = splitTransitions(value)
        setTable(data)
        changed()
    }

    const onStateNameChange = (index: number, value: string) => {
        const data = [...table()]
        data[index].name = value
        setTable(data)
        changed()
    }

    const onDeleteRow = (index: number) => {
        const values = [...table()]
        values.splice(index, 1)
        setTable(values)
        changed()
    }

    const onDeleteColumn = (index: number) => {
        const alphabet = [...symbols()]
        alphabet.splice(index, 1)
        setSymbols(alphabet)

        const data = table().map((row) => {
            let newRow = row
            newRow.transitions.splice(index, 1)
            return newRow
        })
        setTable(data)
        changed()
    }


    return {
        onAddRow,
        onSymbolChange,
        onStateTypeChange,
        onAddColumn,
        onTransitionChange,
        onStateNameChange,
        onDeleteRow,
        onDeleteColumn
    }
}