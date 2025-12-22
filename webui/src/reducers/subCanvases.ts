import { createAction, ActionsUnion } from '../utils/redux'
import SubCanvasItem from 'interfaces/SubCanvasItem'
import { algorithmGraphFromJSON } from 'interfaces/AlgorithmGraph'

export type SubCanvasesState = SubCanvasItem[]

export const initialSubCanvasesState: SubCanvasesState = [{
    name: "String manipulation",
    desc: "random string shinanigans",
    graph: algorithmGraphFromJSON(JSON.stringify({ "nodes": { "17447b1f-1454-494e-8a1e-0a63ca8caddd": { "id": "17447b1f-1454-494e-8a1e-0a63ca8caddd", "position": { "x": 564.6633333333333, "y": 516.4166666666666 }, "name": "string::generate::RandomStringFactory", "width": 215.9166717529297, "height": 64, "params": [{ "name": "size", "type": "long unsigned" }, { "name": "alphabet", "type": "ext::set<Universal type>" }], "templateParams": [], "resultType": "string::LinearString<Universal type>", "nodeType": "algorithm", "value": "", "overloads": [{ "docs": "Generates a random string of given size\n\n@param size the length of the generated string\n@param alphabet alphabet of the generated string\n@return random string", "params": [{ "name": "size", "type": "long unsigned" }, { "name": "alphabet", "type": "ext::set<Universal type>" }], "resultType": "string::LinearString<Universal type>" }], "docs": "Generates a random string of given size\n\n@param size the length of the generated string\n@param alphabet alphabet of the generated string\n@return random string" }, "25126929-ae81-4fdf-a89d-255e9a9235ab": { "id": "25126929-ae81-4fdf-a89d-255e9a9235ab", "position": { "x": 833.4300000000001, "y": 613.0066666666665 }, "name": "string::transform::StringReverse", "width": 144.98332977294922, "height": 64, "params": [{ "name": "arg", "type": "string::LinearString<Universal type>" }], "templateParams": [], "resultType": "string::LinearString<Universal type>", "nodeType": "algorithm", "value": "", "overloads": [{ "docs": "Implements the reverse of a string.\n\n@param arg the string to reverse\n@return string arg ^ R", "params": [{ "name": "arg", "type": "string::LinearString<Universal type>" }], "resultType": "string::LinearString<Universal type>" }], "docs": "Implements the reverse of a string.\n\n@param arg the string to reverse\n@return string arg ^ R" }, "894f40cd-48ff-482e-b0eb-98768dc26b89": { "id": "894f40cd-48ff-482e-b0eb-98768dc26b89", "position": { "x": 1148, "y": 324 }, "name": "Output", "width": 81.06666564941406, "height": 64, "params": [{ "name": "input", "type": "abstraction::UnspecifiedType" }], "templateParams": [], "resultType": "", "nodeType": "output" }, "41c256c8-4a4e-4a12-ae50-19f953b74f0b": { "id": "41c256c8-4a4e-4a12-ae50-19f953b74f0b", "position": { "x": 1166, "y": 611 }, "name": "Output", "width": 81.06666564941406, "height": 64, "params": [{ "name": "input", "type": "abstraction::UnspecifiedType" }], "templateParams": [], "resultType": "", "nodeType": "output" }, "549e0e15-acd2-4a99-a03a-57531cdc514d": { "id": "549e0e15-acd2-4a99-a03a-57531cdc514d", "position": { "x": 993, "y": 163 }, "name": "string::transform::StringConcatenate", "width": 187.96665954589844, "height": 64, "params": [{ "name": "first", "type": "string::LinearString<Universal type>" }, { "name": "second", "type": "string::LinearString<Universal type>" }], "templateParams": [], "resultType": "string::LinearString<Universal type>", "nodeType": "algorithm", "overloads": [{ "docs": "Implements concatenation of two strings.\n\n@param first the first string to concatenate\n@param second the second string to concatenate\n@return string first . second", "params": [{ "name": "first", "type": "string::LinearString<Universal type>" }, { "name": "second", "type": "string::LinearString<Universal type>" }], "resultType": "string::LinearString<Universal type>" }], "docs": "Implements concatenation of two strings.\n\n@param first the first string to concatenate\n@param second the second string to concatenate\n@return string first . second" }, "96b5a850-19a2-4bca-99db-c7a4acaaf4b8": { "id": "96b5a850-19a2-4bca-99db-c7a4acaaf4b8", "position": { "x": 1227, "y": 159 }, "name": "Output", "width": 81.06666564941406, "height": 64, "params": [{ "name": "input", "type": "abstraction::UnspecifiedType" }], "templateParams": [], "resultType": "", "nodeType": "output", "overloads": [{ "docs": "Implements concatenation of two strings.\n\n@param first the first string to concatenate\n@param second the second string to concatenate\n@return string first . second", "params": [{ "name": "first", "type": "string::LinearString<Universal type>" }, { "name": "second", "type": "string::LinearString<Universal type>" }], "resultType": "string::LinearString<Universal type>" }], "docs": "Implements concatenation of two strings.\n\n@param first the first string to concatenate\n@param second the second string to concatenate\n@return string first . second" } }, "edges": { "8b8350d0-9bbf-441b-b8bd-8547f0db4981": { "id": "8b8350d0-9bbf-441b-b8bd-8547f0db4981", "startNodeId": "17447b1f-1454-494e-8a1e-0a63ca8caddd", "endNodeId": "25126929-ae81-4fdf-a89d-255e9a9235ab", "endParamIndex": 0 }, "b9766f47-694b-4854-8154-9c9142470841": { "id": "b9766f47-694b-4854-8154-9c9142470841", "startNodeId": "17447b1f-1454-494e-8a1e-0a63ca8caddd", "endNodeId": "894f40cd-48ff-482e-b0eb-98768dc26b89", "endParamIndex": 0 }, "a4a3bc8a-a132-4d82-afde-2d8ecc05970c": { "id": "a4a3bc8a-a132-4d82-afde-2d8ecc05970c", "startNodeId": "25126929-ae81-4fdf-a89d-255e9a9235ab", "endNodeId": "41c256c8-4a4e-4a12-ae50-19f953b74f0b", "endParamIndex": 0 }, "1e0c450e-dd34-4a83-a938-68a6c8940968": { "id": "1e0c450e-dd34-4a83-a938-68a6c8940968", "startNodeId": "17447b1f-1454-494e-8a1e-0a63ca8caddd", "endNodeId": "549e0e15-acd2-4a99-a03a-57531cdc514d", "endParamIndex": 0 }, "f064e1e0-a10b-42b6-92fb-c805bbae4bca": { "id": "f064e1e0-a10b-42b6-92fb-c805bbae4bca", "startNodeId": "25126929-ae81-4fdf-a89d-255e9a9235ab", "endNodeId": "549e0e15-acd2-4a99-a03a-57531cdc514d", "endParamIndex": 1 }, "800f92a3-3cea-4bec-9a28-c7ea26e6152e": { "id": "800f92a3-3cea-4bec-9a28-c7ea26e6152e", "startNodeId": "549e0e15-acd2-4a99-a03a-57531cdc514d", "endNodeId": "96b5a850-19a2-4bca-99db-c7a4acaaf4b8", "endParamIndex": 0 } } }))
}]

export const subCanvasesActions = {
    setSubCanvases: (items: SubCanvasItem[]) => createAction('setSubCanvases', items),
    addSubCanvas: (item: SubCanvasItem) => createAction('addSubCanvas', item),
    removeSubCanvas: (index: number) => createAction('removeSubCanvas', index),
}

export type SubCanvasesActions = ActionsUnion<typeof subCanvasesActions>

export const subCanvasesReducer = (
    state: SubCanvasesState = initialSubCanvasesState,
    action: SubCanvasesActions
) => {
    switch (action.type) {
        case 'setSubCanvases':
            return action.payload
        case 'addSubCanvas':
            return [...state, action.payload]
        case 'removeSubCanvas':
            return state.filter((_, i) => i !== action.payload)
        default:
            return state
    }
}

export default subCanvasesReducer