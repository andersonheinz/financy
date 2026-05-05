"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authResolvers = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jwt_1 = require("../../lib/jwt");
exports.authResolvers = {
    Query: {
        me: async (_parent, _args, ctx) => {
            if (!ctx.userId) {
                throw new Error("Unauthorized");
            }
            const user = await ctx.prisma.user.findUnique({
                where: { id: ctx.userId },
            });
            if (!user) {
                throw new Error("User not found");
            }
            return user;
        },
    },
    Mutation: {
        register: async (_parent, { input }, ctx) => {
            const email = input.email.trim().toLowerCase();
            const existingUser = await ctx.prisma.user.findUnique({
                where: { email },
            });
            if (existingUser) {
                throw new Error("Email already in use");
            }
            const passwordHash = await bcryptjs_1.default.hash(input.password, 10);
            const user = await ctx.prisma.user.create({
                data: {
                    name: input.name.trim(),
                    email,
                    passwordHash,
                },
            });
            const token = (0, jwt_1.signToken)({
                sub: user.id,
                email: user.email,
            });
            return {
                token,
                user,
            };
        },
        login: async (_parent, { input }, ctx) => {
            const email = input.email.trim().toLowerCase();
            const user = await ctx.prisma.user.findUnique({
                where: { email },
            });
            if (!user) {
                throw new Error("Invalid credentials");
            }
            const passwordMatches = await bcryptjs_1.default.compare(input.password, user.passwordHash);
            if (!passwordMatches) {
                throw new Error("Invalid credentials");
            }
            const token = (0, jwt_1.signToken)({
                sub: user.id,
                email: user.email,
            });
            return {
                token,
                user,
            };
        },
        updateUser: async (_parent, { input }, ctx) => {
            if (!ctx.userId) {
                throw new Error("Unauthorized");
            }
            const name = input.name.trim();
            if (!name) {
                throw new Error("Name is required");
            }
            if (name.length < 3) {
                throw new Error("Name must have at least 3 characters");
            }
            const user = await ctx.prisma.user.findUnique({
                where: {
                    id: ctx.userId,
                },
            });
            if (!user) {
                throw new Error("User not found");
            }
            return ctx.prisma.user.update({
                where: {
                    id: ctx.userId,
                },
                data: {
                    name,
                },
            });
        },
    },
};
