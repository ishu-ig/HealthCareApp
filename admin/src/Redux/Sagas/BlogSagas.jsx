import { put, takeEvery } from "redux-saga/effects";
import {
  CREATE_BLOG,
  CREATE_BLOG_RED,
  DELETE_BLOG,
  DELETE_BLOG_RED,
  GET_BLOG,
  GET_BLOG_RED,
  UPDATE_BLOG,
  UPDATE_BLOG_RED,
} from "../Constants";
import {
  createMultiPartRecord,
  deleteRecord,
  getRecord,
  updateMultiPartRecord,
} from "./Services/ApiCallingService";

function* createSaga(action) {
  let response = yield createMultiPartRecord("blog", action.payload);
  yield put({ type: CREATE_BLOG_RED, payload: response?.data });
}

function* getSaga(action) {
  let response = yield getRecord("blog");
  yield put({ type: GET_BLOG_RED, payload: response?.data });
}

function* updateSaga(action) {
  let response = yield updateMultiPartRecord("blog", action.payload);
  yield put({ type: UPDATE_BLOG_RED, payload: response?.data });
}

function* deleteSaga(action) {
  yield deleteRecord("blog", action.payload);
  yield put({ type: DELETE_BLOG_RED, payload: action.payload });
}

export default function* blogSagas() {
  yield takeEvery(CREATE_BLOG, createSaga);
  yield takeEvery(GET_BLOG, getSaga);
  yield takeEvery(UPDATE_BLOG, updateSaga);
  yield takeEvery(DELETE_BLOG, deleteSaga);
}