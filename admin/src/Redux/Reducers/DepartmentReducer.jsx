import { CREATE_DEPARTMENT_RED, DELETE_DEPARTMENT_RED, GET_DEPARTMENT_RED, UPDATE_DEPARTMENT_RED } from "../Constants";

export default function DepartmentReducer(state=[], action) {
    switch (action.type) {
        case CREATE_DEPARTMENT_RED:
            let newstate = [...state]
            newstate.push(action.payload)
            return newstate

        case GET_DEPARTMENT_RED:
            return action.payload

        case UPDATE_DEPARTMENT_RED:
            let index = state.findIndex(x => x._id === action.payload._id)
            state[index].name = action.payload.name
            state[index].pic = action.payload.pic
            state[index].active = action.payload.active
            return state

        case DELETE_DEPARTMENT_RED:
            return state.filter(x => x._id !== action.payload._id)

        default:
            return state
    }
}
