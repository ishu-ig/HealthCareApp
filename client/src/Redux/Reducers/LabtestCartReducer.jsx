import {
    CREATE_LABTESTCART_RED,
    DELETE_LABTESTCART_RED,
    GET_LABTESTCART_RED,
    UPDATE_LABTESTCART_RED,
} from "../Constants";

export default function LabtestCartReducer(state = [], action) {
    switch (action.type) {
        case CREATE_LABTESTCART_RED: {
            if (!action.payload) return state;
            const exists = state.some((x) => x._id === action.payload._id);
            if (exists) {
                return state.map((x) => (x._id === action.payload._id ? action.payload : x));
            }
            return [action.payload, ...state];
        }

        case GET_LABTESTCART_RED:
            return Array.isArray(action.payload) ? action.payload : [];

        case UPDATE_LABTESTCART_RED: {
            if (!action.payload?._id) return state;
            return state.map((x) =>
                x._id === action.payload._id
                    ? { ...x, ...action.payload, total: action.payload.total }
                    : x
            );
        }

        case DELETE_LABTESTCART_RED:
            return state.filter((x) => x._id !== action.payload?._id);

        default:
            return state;
    }
}
