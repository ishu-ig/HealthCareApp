import { CREATE_PRESCRIPTION, DELETE_PRESCRIPTION, GET_PRESCRIPTION, GET_SINGLE_PRESCRIPTION, UPDATE_PRESCRIPTION } from "../Constants";

export function createPrescription(data) {
    return {
        type: CREATE_PRESCRIPTION,
        payload: data
    }
}

export function getPrescription() {
    return {
        type: GET_PRESCRIPTION
    }
}

export function getSinglePrescription(id) {
    return {
        type: GET_SINGLE_PRESCRIPTION,
        payload: id
    };
}

export function updatePrescription(data) {
    return {
        type: UPDATE_PRESCRIPTION,
        payload: data
    }
}

export function deletePrescription(data) {
    return {
        type: DELETE_PRESCRIPTION,
        payload: data
    }
}