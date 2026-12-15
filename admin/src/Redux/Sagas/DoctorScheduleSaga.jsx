import { put, takeEvery } from "redux-saga/effects";

import {
    CREATE_DOCTORSCHEDULE,
    CREATE_DOCTORSCHEDULE_RED,
    GET_DOCTORSCHEDULE,
    GET_DOCTORSCHEDULE_RED,
    GET_SINGLE_DOCTORSCHEDULE,
    GET_SINGLE_DOCTORSCHEDULE_RED,
    UPDATE_DOCTORSCHEDULE,
    UPDATE_DOCTORSCHEDULE_RED,
    DELETE_DOCTORSCHEDULE,
    DELETE_DOCTORSCHEDULE_RED
} from "../Constants";

import {
    createRecord,
    getRecord,
    getSingleRecord,
    updateRecord,
    deleteRecord
} from "./Services/ApiCallingService";

function* createSaga(action) {
    const response = yield createRecord("doctorSchedule", action.payload);
    yield put({ type: CREATE_DOCTORSCHEDULE_RED, payload: response.data });
}

function* getSaga() {
    const response = yield getRecord("doctorSchedule");
    yield put({ type: GET_DOCTORSCHEDULE_RED, payload: response.data });
}

function* getSingleSaga(action) {
    const response = yield getSingleRecord("doctorSchedule", action.payload);
    yield put({ type: GET_SINGLE_DOCTORSCHEDULE_RED, payload: response.data });
}

function* updateSaga(action) {
    const response = yield updateRecord("doctorSchedule", action.payload);
    yield put({ type: UPDATE_DOCTORSCHEDULE_RED, payload: response.data });
}

function* deleteSaga(action) {
    yield deleteRecord("doctorSchedule", action.payload);
    yield put({ type: DELETE_DOCTORSCHEDULE_RED, payload: action.payload });
}

export default function* doctorScheduleSaga() {
    yield takeEvery(CREATE_DOCTORSCHEDULE, createSaga);
    yield takeEvery(GET_DOCTORSCHEDULE, getSaga);
    yield takeEvery(GET_SINGLE_DOCTORSCHEDULE, getSingleSaga);
    yield takeEvery(UPDATE_DOCTORSCHEDULE, updateSaga);
    yield takeEvery(DELETE_DOCTORSCHEDULE, deleteSaga);
}