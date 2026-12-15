import {
  CREATE_DOCTORAPPOINTMENT_RED,
  DELETE_DOCTORAPPOINTMENT_RED,
  GET_DOCTORAPPOINTMENT_RED,
  GET_SINGLE_DOCTORAPPOINTMENT_RED,
  UPDATE_DOCTORAPPOINTMENT_RED,
} from "../Constants";

export default function DoctorAppointmentReducer(state = [], action) {
  switch (action.type) {
    case CREATE_DOCTORAPPOINTMENT_RED:
      return [action.payload, ...state];

    case GET_DOCTORAPPOINTMENT_RED:
      return action.payload; // ✅ replace state with the fetched array

    case GET_SINGLE_DOCTORAPPOINTMENT_RED:
      return state.map((x) =>
        x._id === action.payload._id ? action.payload : x
      ); // ✅ update matching record instead of prepending a duplicate

    case UPDATE_DOCTORAPPOINTMENT_RED:
      return state.map((x) =>
        x._id === action.payload._id ? action.payload : x
      );

    case DELETE_DOCTORAPPOINTMENT_RED:
      return state.filter((x) => x._id !== action.payload._id);

    default:
      return state;
  }
}