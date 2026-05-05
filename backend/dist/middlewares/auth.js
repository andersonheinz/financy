"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getUserIdFromAuthHeader = getUserIdFromAuthHeader;
const jwt_1 = require("../lib/jwt");
function getUserIdFromAuthHeader(authHeader) {
    console.log("authHeader recebido:", authHeader);
    if (!authHeader)
        return null;
    if (!authHeader.startsWith("Bearer "))
        return null;
    const token = authHeader.slice(7);
    try {
        const payload = (0, jwt_1.verifyToken)(token);
        console.log("payload decodificado:", payload);
        return payload.sub;
    }
    catch (error) {
        console.error("erro ao verificar token:", error);
        return null;
    }
}
