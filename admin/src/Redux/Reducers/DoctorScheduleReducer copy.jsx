import {
    CREATE_DOCTORSCHEDULE_RED,
    GET_DOCTORSCHEDULE_RED,
    UPDATE_DOCTORSCHEDULE_RED,
    DELETE_DOCTORSCHEDULE_RED,
    GET_SINGLE_DOCTORSCHEDULE_RED
} from "../Constants";

export default function DoctorScheduleReducer(state = [], action) {
    switch (action.type) {

        case CREATE_DOCTORSCHEDULE_RED:
            return [action.payload, ...state];

        case GET_DOCTORSCHEDULE_RED:
            return action.payload;

        case GET_SINGLE_DOCTORSCHEDULE_RED:
            return [action.payload];

        case UPDATE_DOCTORSCHEDULE_RED:
            return state.map(item =>
                item._id === action.payload._id
                    ? action.payload
                    : item
            );

        case DELETE_DOCTORSCHEDULE_RED:
            return state.filter(
                item => item._id !== action.payload._id
            );

        default:
            return state;
    }
}