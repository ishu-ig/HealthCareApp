import { CREATE_DEPARTMENT, DELETE_DEPARTMENT, GET_DEPARTMENT, UPDATE_DEPARTMENT } from "../Constants";

export function createDepartment(data) {
    return {
        type: CREATE_DEPARTMENT,
        payload: data
    }
}

export function getDepartment() {
    return {
        type: GET_DEPARTMENT
    }
}

export function updateDepartment(data) {
    return {
        type: UPDATE_DEPARTMENT,
        payload: data
    }
}

export function deleteDepartment(data) {
    return {
        type: DELETE_DEPARTMENT,
        payload: data
    }
}