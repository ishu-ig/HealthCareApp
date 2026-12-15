import {
    CREATE_NURSESCHEDULE_RED,
    GET_NURSESCHEDULE_RED,
    UPDATE_NURSESCHEDULE_RED,
    DELETE_NURSESCHEDULE_RED,
    GET_SINGLE_NURSESCHEDULE_RED
} from "../Constants";

export default function NurseScheduleReducer(state = [], action) {
    switch (action.type) {

        case CREATE_NURSESCHEDULE_RED:
            return [action.payload, ...state];

        case GET_NURSESCHEDULE_RED:
            return action.payload;

        case GET_SINGLE_NURSESCHEDULE_RED:
            return [action.payload];

        case UPDATE_NURSESCHEDULE_RED:
            return state.map(item =>
                item._id === action.payload._id
                    ? action.payload
                    : item
            );

        case DELETE_NURSESCHEDULE_RED:
            return state.filter(
                item => item._id !== action.payload._id
            );

        default:
            return state;
    }
}