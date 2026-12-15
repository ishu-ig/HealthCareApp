import {
  CREATE_HEALTH_PACKAGE_RED,
  DELETE_HEALTH_PACKAGE_RED,
  GET_HEALTH_PACKAGE_RED,
  UPDATE_HEALTH_PACKAGE_RED,
} from "../Constants";

export default function HealthPackageReducer(state = [], action) {
  switch (action.type) {
    case CREATE_HEALTH_PACKAGE_RED:
      return [action.payload, ...state];

    case GET_HEALTH_PACKAGE_RED:
      return action.payload || [];

    case UPDATE_HEALTH_PACKAGE_RED: {
      const index = state.findIndex((x) => x._id === action.payload._id);
      if (index !== -1) {
        state[index] = action.payload;
        return [...state];
      }
      return state;
    }

    case DELETE_HEALTH_PACKAGE_RED:
      return state.filter((x) => x._id !== action.payload._id);

    default:
      return state;
  }
}
