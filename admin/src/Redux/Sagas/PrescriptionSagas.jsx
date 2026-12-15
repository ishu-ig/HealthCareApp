import { put, takeEvery } from "redux-saga/effects";
import {
    CREATE_PRESCRIPTION,
    CREATE_PRESCRIPTION_RED,
    GET_PRESCRIPTION,
    GET_PRESCRIPTION_RED,
    GET_SINGLE_PRESCRIPTION,
    GET_SINGLE_PRESCRIPTION_RED,
    UPDATE_PRESCRIPTION,
    UPDATE_PRESCRIPTION_RED,
    DELETE_PRESCRIPTION,
    DELETE_PRESCRIPTION_RED
} from "../Constants";

import {
    createRecord,
    deleteRecord,
    getRecord,
    getSingleRecord,
    updateRecord,
    getByDoctorRecord,
    getByPatientRecord
} from "./Services/ApiCallingService";


function* createSaga(action) {
    let response = yield createRecord("prescription", action.payload);
    yield put({
        type: CREATE_PRESCRIPTION_RED,
        payload: response.data
    });
}

function* getSaga() {
    let response = yield getRecord("prescription");
    yield put({
        type: GET_PRESCRIPTION_RED,
        payload: response.data
    });
}

function* getSingleSaga(action) {
    let response = yield getSingleRecord("prescription", action.payload);
    yield put({
        type: GET_SINGLE_PRESCRIPTION_RED,
        payload: response.data
    });
}

function* updateSaga(action) {
    let response = yield updateRecord("prescription", action.payload);
    yield put({
        type: UPDATE_PRESCRIPTION_RED,
        payload: response.data
    });
}

function* deleteSaga(action) {
    yield deleteRecord("prescription", action.payload);
    yield put({
        type: DELETE_PRESCRIPTION_RED,
        payload: action.payload
    });
}

export default function* prescriptionSaga() {
    yield takeEvery(CREATE_PRESCRIPTION, createSaga);
    yield takeEvery(GET_PRESCRIPTION, getSaga);
    yield takeEvery(GET_SINGLE_PRESCRIPTION, getSingleSaga);
    yield takeEvery(UPDATE_PRESCRIPTION, updateSaga);
    yield takeEvery(DELETE_PRESCRIPTION, deleteSaga);
}