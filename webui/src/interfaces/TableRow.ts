import Data, { StateMap, TransitionMap } from 'interfaces/StateData'
import ITransition from 'interfaces/Transition'
import { Set } from 'immutable'
import { v4 as uuidv4 } from 'uuid'
import { EPSILON_CHAR } from 'components/WebUI/Dialog/OutputDialog/OutputTable'

export const stateTypes = ['', 'in', 'out', 'inout'] as const
export type StateType = typeof stateTypes[number]

/**
 * Automaton table row
 */
export interface Row {
    id: string
    type: StateType
    stateName: string
    transitions: string[]
}

/**
 * Table object
 */
export interface TableAutomaton {
    symbols: string[]
    table: Row[]
}

function findStateNameById(id: string, states: StateMap) {
    let value = Object.values(states).find((state) => state.id === id)
    if (value === undefined)
        return ''
    return value.name
}

/**
 * Returns array of end states for row on the basis of alphabet symbol's order in the header
 * @param state
 * @param states all automaton's states
 * @param transitions all automatons's states
 * @param alphabet symbols in the order of table's header
 */
function getTransitions(state: string, states: StateMap, transitions: TransitionMap, alphabet: string[]) {
    let resultTransitions: string[] = []
    let stateTransitions: ITransition[] = []
    let endStatesNames: string[] = []

    //get end states by symbol
    alphabet.forEach((symbol) => {
        //find all transitions for the state and the symbol
        stateTransitions = Object.values(transitions).filter((transition) =>
            transition.startState === state && transition.name === symbol)
        //get end states from found transitions
        endStatesNames = stateTransitions.map((endState) => {
            return findStateNameById(endState.endState, states)
        })
        if (endStatesNames.length === 0)
            endStatesNames.push('-')
        resultTransitions.push(endStatesNames.join(', '))
    })

    return resultTransitions
}

/**
 * Create rows from automaton object
 * @param automaton
 * @param alphabet
 */
export function createTableRows(automaton: Data, alphabet: string[]) {
    let rows: Row[] = []
    Object.values(automaton.states).map((state) => {
        const initial = automaton.initialStates.some((initial) => initial === state.id)
        const final = automaton.finalStates.some((final) => final === state.id)
        let type: StateType = ''
        if (initial && final)
            type = 'inout'
        else if (initial)
            type = 'in'
        else if (final)
            type = 'out'

        rows.push(
            {
                id: uuidv4(),
                type: type,
                stateName: state.name,
                transitions : getTransitions(state.id, automaton.states, automaton.transitions, alphabet)
            })
        }
    )

    return rows
}

/**
 * Get alphabet from transitions
 * @param transitions
 */
export const getAlphabet = (transitions: TransitionMap) => {
    const alphabet = Object.values(transitions).map((value: ITransition) => value.name)
    return Set(alphabet)
}

/**
 * Sorts alphabet with espilon in the last position
 * @param a
 * @param b
 */
export const sortAlphabet = (a: string, b: string) => {
    if (a === EPSILON_CHAR) //check epsilon first
        return 1
    else if (b === EPSILON_CHAR)
        return -1
    else
        return a.localeCompare(b)
}

export function splitTransitions(states: string): string[] {
    return states.split(/[,|]/g)
        .map((singleState) => singleState.trim())
        .filter((filterState) => filterState !== '')
}

export function rowToAutomaton(automaton: TableAutomaton): Data {
    let states: StateMap = automaton.table.reduce((acc, row) => {
        //skip empty row
        if (row.stateName === '')
            return acc

        const id = uuidv4()
        return {
            ...acc,
            [id]: {
                id,
                name: row.stateName,
                position: {x: 0, y: 0},
                size: 0
            }
        }
    }, {} as StateMap)

    const initialStates: string[] = automaton.table.reduce((acc, row) => {
        if (row.type == 'in' || row.type == 'inout') {
            const state = Object.values(states).find((state) => state.name === row.stateName)
            if (state) {
                acc.push(state.id)
                return acc
            }
        }
        return acc
    }, [] as string[])

    const finalStates: string[] = automaton.table.reduce((acc, row) => {
        if (row.type == 'out' || row.type == 'inout') {
            const state = Object.values(states).find((state) => state.name === row.stateName)
            if (state) {
                acc.push(state.id)
                return acc
            }
        }
        return acc
    }, [] as string[])

    const transitions = automaton.table.reduce(
        (acc, row) => {
            const start = Object.values(states).find((state) =>
                state.name === row.stateName
            )

            row.transitions.forEach((transition, index) => {
                const singleTransitions = splitTransitions(transition)

                singleTransitions.forEach((endState) => {
                    const id = uuidv4()

                    const end = Object.values(states).find((state) =>
                        state.name === endState
                    )

                    let endId = ''
                    //add states with missing row
                    if (!end) {
                        endId = uuidv4()
                        states = {
                            ...states,
                            [endId]: {
                                id: endId,
                                name: endState,
                                position: {x: 0, y: 0},
                                size: 0
                            }
                        }
                    }

                    if (start)
                        acc[id] = {
                            id,
                            name: automaton.symbols[index],
                            startState: start.id,
                            endState: end ? end.id : endId
                        }
                })
            })
            return acc
        },
        {} as TransitionMap
    )

    return {
        initialStates,
        finalStates,
        states,
        transitions
    }
}
