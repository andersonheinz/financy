"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const prisma_1 = require("./lib/prisma");
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.get("/", async (_req, res) => {
    const usersCount = await prisma_1.prisma.user.count();
    res.json({
        message: "Financy API running 🚀",
        usersCount,
    });
});
app.listen(3333, () => {
    console.log("Server running on http://localhost:3333");
});
