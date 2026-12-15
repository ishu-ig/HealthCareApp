const jwt = require("jsonwebtoken")

// One secret per role. Adjust env var names here if yours differ —
// everything else just references this map by role name.
const SECRETS = {
    admin: process.env.JWT_SECRET_KEY_ADMIN,
    user: process.env.JWT_SECRET_KEY_BUYER,
    lab: process.env.JWT_SECRET_KEY_LAB,
    doctor: process.env.JWT_SECRET_KEY_DOCTOR,
    hospital: process.env.JWT_SECRET_KEY_HOSPITAL,
    nurse: process.env.JWT_SECRET_KEY_NURSE,
}

function verifyToken(rawToken, roles = ["user", "doctor", "admin", "lab", "hospital", "nurse"]) {
    if (!rawToken || typeof rawToken !== "string") {
        return { valid: false, expired: false };
    }
    const token = rawToken.startsWith("Bearer ") ? rawToken.slice(7).trim() : rawToken.trim();
    if (!token) {
        return { valid: false, expired: false };
    }

    let sawExpired = false;
    for (const role of roles) {
        const secret = SECRETS[role];
        if (!secret) continue;
        try {
            const decoded = jwt.verify(token, secret);
            const doc = decoded?.data || decoded;
            return { valid: true, expired: false, matchedRole: role, data: doc };
        } catch (error) {
            if (error.name === "TokenExpiredError") sawExpired = true;
        }
    }
    return { valid: false, expired: sawExpired };
}

// Builds a middleware that accepts a token signed with ANY of the given
// roles' secrets. Usage:
//   verifyRoles("admin")                -> admin only
//   verifyRoles("user", "admin")        -> either user or admin (old "verifyBoth")
//   verifyRoles("doctor", "nurse")      -> either doctor or nurse
function verifyRoles(...roles) {
    return function (req, res, next) {
        const token = req.headers.authorization;

        if (!token) {
            return res.status(401).send({
                result: "Fail",
                reason: "You Are Not An Authorized Person to Access this API"
            });
        }

        const result = verifyToken(token, roles);
        if (result.valid) {
            req.auth = result;
            return next();
        }

        if (result.expired) {
            return res.status(498).send({
                result: "Fail",
                reason: "Token Expired. Please Login Again to Access This API"
            });
        }

        return res.status(401).send({
            result: "Fail",
            reason: "You Are Not An Authorized Person to Access this API"
        });
    };
}

module.exports = {
    // single-role shortcuts
    verifyAdmin: verifyRoles("admin"),
    verifyUser: verifyRoles("user"),
    verifyLab: verifyRoles("lab"),
    verifyDoctor: verifyRoles("doctor"),
    verifyHospital: verifyRoles("hospital"),
    verifyNurse: verifyRoles("nurse"),

    // existing combined check, now built on the same helper
    verifyBoth: verifyRoles("user", "admin"),

    // exposed so routes can compose any other combination inline, e.g.
    // router.get("/x", verifyRoles("admin", "doctor", "nurse"), handler)
    verifyRoles: verifyRoles,
    verifyToken: verifyToken,
};