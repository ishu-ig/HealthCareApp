import { put, takeEvery } from "redux-saga/effects";
import { CREATE_DEPARTMENT, CREATE_DEPARTMENT_RED, DELETE_DEPARTMENT, DELETE_DEPARTMENT_RED, GET_DEPARTMENT, GET_DEPARTMENT_RED, UPDATE_DEPARTMENT, UPDATE_DEPARTMENT_RED } from "../Constants";
// import { createRecord, deleteRecord, getRecord,  updateRecord } from "./Services/ApiCallingService";
import { createMultiPartRecord, deleteRecord, getRecord, updateMultiPartRecord } from "./Services/ApiCallingService";

function* createSaga(action) {
    // let response = yield createRecord("department", action.payload)
    let response = yield createMultiPartRecord("department", action.payload)
    yield put({ type: CREATE_DEPARTMENT_RED, payload: response.data })
}

function* getSaga(action) {
    let response = yield getRecord("department")
    yield put({ type: GET_DEPARTMENT_RED, payload: response.data })
}

function* updateSaga(action) {
    // yield updateRecord("department", action.payload)
    // yield put({ type: UPDATE_DEPARTMENT_RED, payload: action.payload })
    let response = yield updateMultiPartRecord("department", action.payload)
    yield put({ type: UPDATE_DEPARTMENT_RED, payload: response.data })
}
function* deleteSaga(action) {
    yield deleteRecord("department", action.payload)
    yield put({ type: DELETE_DEPARTMENT_RED, payload: action.payload })
}
export default function* departmentSaga() {
    yield takeEvery(CREATE_DEPARTMENT, createSaga)
    yield takeEvery(GET_DEPARTMENT, getSaga)
    yield takeEvery(UPDATE_DEPARTMENT, updateSaga)
    yield takeEvery(DELETE_DEPARTMENT, deleteSaga)
}