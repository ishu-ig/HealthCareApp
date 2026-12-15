import {
    CREATE_NURSESCHEDULE,
    GET_NURSESCHEDULE,
    GET_SINGLE_NURSESCHEDULE,
    UPDATE_NURSESCHEDULE,
    DELETE_NURSESCHEDULE
} from "../Constants";

export function createNurseSchedule(data) {
    return {
        type: CREATE_NURSESCHEDULE,
        payload: data
    };
}

export function getNurseSchedule() {
    return {
        type: GET_NURSESCHEDULE
    };
}

export function getSingleNurseSchedule(id) {
    return {
        type: GET_SINGLE_NURSESCHEDULE,
        payload: id
    };
}

export function updateNurseSchedule(data) {
    return {
        type: UPDATE_NURSESCHEDULE,
        payload: data
    };
}

export function deleteNurseSchedule(data) {
    return {
        type: DELETE_NURSESCHEDULE,
        payload: data
    };
}