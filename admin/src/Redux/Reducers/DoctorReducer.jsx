import { CREATE_DOCTOR_RED, DELETE_DOCTOR_RED, GET_DOCTOR_RED, GET_SINGLE_DOCTOR_RED, UPDATE_DOCTOR_RED } from "../Constants";

export default function DoctorReducer(state = [], action) {
    switch (action.type) {
        case CREATE_DOCTOR_RED:
            return Array.isArray(state) ? [...state, action.payload] : [action.payload];

        case GET_DOCTOR_RED:
            return Array.isArray(action.payload) ? action.payload : (action.payload ? [action.payload] : []);

        case GET_SINGLE_DOCTOR_RED:
            if (!action.payload) return Array.isArray(state) ? state : [];
            const list = Array.isArray(state) ? state : [];
            const exists = list.some((x) => x && x._id === action.payload._id);
            if (exists) {
                return list.map((x) => (x && x._id === action.payload._id ? { ...x, ...action.payload } : x));
            }
            return [...list, action.payload];

        case UPDATE_DOCTOR_RED:
            if (!Array.isArray(state)) return action.payload ? [action.payload] : [];
            return state.map((doctor) =>
                doctor && doctor._id === action.payload._id
                    ? { ...doctor, ...action.payload }
                    : doctor,
            );

        case DELETE_DOCTOR_RED:
            if (!Array.isArray(state)) return [];
            return state.filter((x) => x && x._id !== action.payload._id);

        default:
            return Array.isArray(state) ? state : [];
    }
}