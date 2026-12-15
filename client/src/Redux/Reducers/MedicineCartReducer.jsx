import {
    CREATE_MEDICINECART_RED,
    DELETE_MEDICINECART_RED,
    GET_MEDICINECART_RED,
    UPDATE_MEDICINECART_RED,
} from "../Constants";

export default function MedicineCartReducer(state = [], action) {
    switch (action.type) {
        case CREATE_MEDICINECART_RED: {
            if (!action.payload) return state;
            const exists = state.some((x) => x._id === action.payload._id);
            if (exists) {
                return state.map((x) => (x._id === action.payload._id ? action.payload : x));
            }
            return [action.payload, ...state];
        }

        case GET_MEDICINECART_RED:
            return Array.isArray(action.payload) ? action.payload : [];

        case UPDATE_MEDICINECART_RED: {
            if (!action.payload?._id) return state;
            return state.map((x) =>
                x._id === action.payload._id
                    ? { ...x, ...action.payload, qty: action.payload.qty, total: action.payload.total }
                    : x
            );
        }

        case DELETE_MEDICINECART_RED:
            return state.filter((x) => x._id !== action.payload?._id);

        default:
            return state;
    }
}
