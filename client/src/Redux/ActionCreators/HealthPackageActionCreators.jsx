import {
  CREATE_HEALTH_PACKAGE,
  DELETE_HEALTH_PACKAGE,
  GET_HEALTH_PACKAGE,
  UPDATE_HEALTH_PACKAGE,
} from "../Constants";

export function createHealthPackage(data) {
  return {
    type: CREATE_HEALTH_PACKAGE,
    payload: data,
  };
}

export function getHealthPackage() {
  return {
    type: GET_HEALTH_PACKAGE,
  };
}

export function updateHealthPackage(data) {
  return {
    type: UPDATE_HEALTH_PACKAGE,
    payload: data,
  };
}

export function deleteHealthPackage(data) {
  return {
    type: DELETE_HEALTH_PACKAGE,
    payload: data,
  };
}
