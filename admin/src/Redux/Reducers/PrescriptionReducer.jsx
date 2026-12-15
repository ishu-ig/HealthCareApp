import {
    CREATE_PRESCRIPTION_RED,
    GET_PRESCRIPTION_RED,
    GET_SINGLE_PRESCRIPTION_RED,
    UPDATE_PRESCRIPTION_RED,
    DELETE_PRESCRIPTION_RED
} from "../Constants";

export default function PrescriptionReducer(state = [], action) {

    switch (action.type) {

        case CREATE_PRESCRIPTION_RED:
            return [action.payload, ...state];

        case GET_PRESCRIPTION_RED:
            return action.payload;

        case GET_SINGLE_PRESCRIPTION_RED:
            return state.map(item =>
                item._id === action.payload._id ? action.payload : item
            );

        case UPDATE_PRESCRIPTION_RED:
            return state.map(item =>
                item._id === action.payload._id ? action.payload : item
            );

        case DELETE_PRESCRIPTION_RED:
            return state.filter(item =>
                item._id !== action.payload._id
            );

        default:
            return state;
    }
}