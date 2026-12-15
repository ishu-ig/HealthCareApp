import { put, takeEvery } from "redux-saga/effects";

import {
    CREATE_NURSESCHEDULE,
    CREATE_NURSESCHEDULE_RED,
    GET_NURSESCHEDULE,
    GET_NURSESCHEDULE_RED,
    GET_SINGLE_NURSESCHEDULE,
    GET_SINGLE_NURSESCHEDULE_RED,
    UPDATE_NURSESCHEDULE,
    UPDATE_NURSESCHEDULE_RED,
    DELETE_NURSESCHEDULE,
    DELETE_NURSESCHEDULE_RED
} from "../Constants";

import {
    createRecord,
    getRecord,
    getSingleRecord,
    updateRecord,
    deleteRecord
} from "./Services/ApiCallingService";

function* createSaga(action) {
    const response = yield createRecord("nurseSchedule", action.payload);
    yield put({ type: CREATE_NURSESCHEDULE_RED, payload: response.data });
}

function* getSaga() {
    const response = yield getRecord("nurseSchedule");
    yield put({ type: GET_NURSESCHEDULE_RED, payload: response.data });
}

function* getSingleSaga(action) {
    const response = yield getSingleRecord("nurseSchedule", action.payload);
    yield put({ type: GET_SINGLE_NURSESCHEDULE_RED, payload: response.data });
}

function* updateSaga(action) {
    const response = yield updateRecord("nurseSchedule", action.payload);
    yield put({ type: UPDATE_NURSESCHEDULE_RED, payload: response.data });
}

function* deleteSaga(action) {
    yield deleteRecord("nurseSchedule", action.payload);
    yield put({ type: DELETE_NURSESCHEDULE_RED, payload: action.payload });
}

export default function* nurseScheduleSaga() {
    yield takeEvery(CREATE_NURSESCHEDULE, createSaga);
    yield takeEvery(GET_NURSESCHEDULE, getSaga);
    yield takeEvery(GET_SINGLE_NURSESCHEDULE, getSingleSaga);
    yield takeEvery(UPDATE_NURSESCHEDULE, updateSaga);
    yield takeEvery(DELETE_NURSESCHEDULE, deleteSaga);
}