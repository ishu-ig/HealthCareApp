// ── helpers ─────────────────────────────────────────────────────────────────
const getBase = () => {
    const raw = process.env.NEXT_PUBLIC_BACKEND_SERVER || 'http://localhost:8000';
    return raw.trim().replace(/\/+$/, '');
};

const getToken = () => {
    if (typeof window === "undefined") return null;
    const token = localStorage.getItem("token");
    if (!token || token === "null" || token === "undefined") return null;
    return token.trim();
};

const getUserId = () => {
    if (typeof window === "undefined") return null;
    const uid = localStorage.getItem("userid");
    if (!uid || uid === "null" || uid === "undefined") return null;
    return uid.trim();
};

const getRole = () => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("role");
};

function buildHeaders(isJson = false) {
    const headers = {};
    if (isJson) headers["content-type"] = "application/json";
    const token = getToken();
    if (token) headers["authorization"] = token;
    return headers;
}

// ── CREATE ───────────────────────────────────────────────────────────────────
export async function createRecord(collection, payload) {
    try {
        const url = `${getBase()}/api/${collection}`;
        const response = await fetch(url, {
            method: "POST",
            headers: buildHeaders(true),
            body: JSON.stringify(payload)
        });
        if (!response.ok) {
            console.warn(`[createRecord:${collection}] HTTP ${response.status} from ${url}`);
            return null;
        }
        return await response.json();
    } catch (error) {
        console.error(`[createRecord:${collection}] error:`, error);
        return null;
    }
}

export async function createMultiPartRecord(collection, payload) {
    try {
        const url = `${getBase()}/api/${collection}`;
        const response = await fetch(url, {
            method: "POST",
            headers: buildHeaders(false),
            body: payload
        });
        if (!response.ok) {
            console.warn(`[createMultiPartRecord:${collection}] HTTP ${response.status} from ${url}`);
            return null;
        }
        return await response.json();
    } catch (error) {
        console.error(`[createMultiPartRecord:${collection}] error:`, error);
        return null;
    }
}

// ── READ ─────────────────────────────────────────────────────────────────────
export async function getRecord(collection) {
    try {
        const base = getBase();
        let url = `${base}/api/${collection}`;
        const uid = getUserId();
        const role = getRole();

        if (
            collection === "medicineCart" ||
            collection === "medicineWishlist" ||
            collection === "labtestCart" ||
            collection === "labtestWishlist"
        ) {
            if (uid) url = `${base}/api/${collection}/${uid}`;
        } else if (
            collection === "medicineCheckout" ||
            collection === "labtestCheckout" ||
            collection === "doctorAppointment" ||
            collection === "nurseAppointment"
        ) {
            if (role === "Buyer" && uid) {
                url = `${base}/api/${collection}/user/${uid}`;
            }
        }

        const response = await fetch(url, {
            method: "GET",
            headers: buildHeaders(true)
        });

        if (!response.ok) {
            console.warn(`[getRecord:${collection}] HTTP ${response.status} from ${url}`);
            return null;
        }
        return await response.json();
    } catch (error) {
        console.error(`[getRecord:${collection}] error connecting to backend:`, error);
        return null;
    }
}

// ── UPDATE ────────────────────────────────────────────────────────────────────
export async function updateRecord(collection, payload) {
    try {
        const id = payload?._id || payload?.id;
        const url = `${getBase()}/api/${collection}/${id}`;
        const response = await fetch(url, {
            method: "PUT",
            headers: buildHeaders(true),
            body: JSON.stringify(payload)
        });
        if (!response.ok) {
            console.warn(`[updateRecord:${collection}] HTTP ${response.status} from ${url}`);
            return null;
        }
        return await response.json();
    } catch (error) {
        console.error(`[updateRecord:${collection}] error:`, error);
        return null;
    }
}

export async function updateMultiPartRecord(collection, payload) {
    try {
        const id = typeof payload?.get === "function" ? payload.get("_id") : payload?._id;
        const url = `${getBase()}/api/${collection}/${id}`;
        const response = await fetch(url, {
            method: "PUT",
            headers: buildHeaders(false),
            body: payload
        });
        if (!response.ok) {
            console.warn(`[updateMultiPartRecord:${collection}] HTTP ${response.status} from ${url}`);
            return null;
        }
        return await response.json();
    } catch (error) {
        console.error(`[updateMultiPartRecord:${collection}] error:`, error);
        return null;
    }
}

// ── DELETE ────────────────────────────────────────────────────────────────────
export async function deleteRecord(collection, payload) {
    try {
        const id = payload?._id || payload?.id;
        const url = `${getBase()}/api/${collection}/${id}`;
        const response = await fetch(url, {
            method: "DELETE",
            headers: buildHeaders(true)
        });
        if (!response.ok) {
            console.warn(`[deleteRecord:${collection}] HTTP ${response.status} from ${url}`);
            return null;
        }
        return await response.json();
    } catch (error) {
        console.error(`[deleteRecord:${collection}] error:`, error);
        return null;
    }
}
