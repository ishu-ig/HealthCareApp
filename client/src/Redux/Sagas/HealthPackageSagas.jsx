import { put, takeEvery } from "redux-saga/effects";
import {
  CREATE_HEALTH_PACKAGE,
  CREATE_HEALTH_PACKAGE_RED,
  DELETE_HEALTH_PACKAGE,
  DELETE_HEALTH_PACKAGE_RED,
  GET_HEALTH_PACKAGE,
  GET_HEALTH_PACKAGE_RED,
  UPDATE_HEALTH_PACKAGE,
  UPDATE_HEALTH_PACKAGE_RED,
} from "../Constants";
import {
  createMultiPartRecord,
  deleteRecord,
  getRecord,
  updateMultiPartRecord,
} from "./Services/ApiCallingService";

function* createSaga(action) {
  const response = yield createMultiPartRecord("healthPackage", action.payload);
  if (response?.data) {
    if (response?.data) yield put({ type: CREATE_HEALTH_PACKAGE_RED, payload: response.data });
  }
}

function* getSaga() {
  const response = yield getRecord("healthPackage");
  if (response?.data) {
    if (response?.data) yield put({ type: GET_HEALTH_PACKAGE_RED, payload: response.data });
  }
}

function* updateSaga(action) {
  const response = yield updateMultiPartRecord("healthPackage", action.payload);
  if (response?.data) {
    if (response?.data) yield put({ type: UPDATE_HEALTH_PACKAGE_RED, payload: response.data });
  }
}

function* deleteSaga(action) {
  yield deleteRecord("healthPackage", action.payload);
  yield put({ type: DELETE_HEALTH_PACKAGE_RED, payload: action.payload });
}

export default function* healthPackageSaga() {
  yield takeEvery(CREATE_HEALTH_PACKAGE, createSaga);
  yield takeEvery(GET_HEALTH_PACKAGE, getSaga);
  yield takeEvery(UPDATE_HEALTH_PACKAGE, updateSaga);
  yield takeEvery(DELETE_HEALTH_PACKAGE, deleteSaga);
}
