import {
    CREATE_DOCTORSCHEDULE,
    GET_DOCTORSCHEDULE,
    GET_SINGLE_DOCTORSCHEDULE,
    UPDATE_DOCTORSCHEDULE,
    DELETE_DOCTORSCHEDULE
} from "../Constants";

export function createDoctorSchedule(data) {
    return {
        type: CREATE_DOCTORSCHEDULE,
        payload: data
    };
}

export function getDoctorSchedule() {
    return {
        type: GET_DOCTORSCHEDULE
    };
}

export function getSingleDoctorSchedule(id) {
    return {
        type: GET_SINGLE_DOCTORSCHEDULE,
        payload: id
    };
}

export function updateDoctorSchedule(data) {
    return {
        type: UPDATE_DOCTORSCHEDULE,
        payload: data
    };
}

export function deleteDoctorSchedule(data) {
    return {
        type: DELETE_DOCTORSCHEDULE,
        payload: data
    };
}