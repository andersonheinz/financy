"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const server_1 = require("@apollo/server");
const express5_1 = require("@as-integrations/express5");
const prisma_1 = require("./lib/prisma");
const auth_1 = require("./middlewares/auth");
const typeDefs_1 = require("./graphql/typeDefs");
const resolvers_1 = require("./graphql/resolvers");
async function bootstrap() {
    const app = (0, express_1.default)();
    app.use((0, cors_1.default)());
    app.use(express_1.default.json());
    const apolloServer = new server_1.ApolloServer({
        typeDefs: typeDefs_1.typeDefs,
        resolvers: resolvers_1.resolvers,
    });
    await apolloServer.start();
    app.use("/graphql", (0, express5_1.expressMiddleware)(apolloServer, {
        context: async ({ req }) => {
            console.log("authorization header:", req.headers.authorization);
            return {
                prisma: prisma_1.prisma,
                userId: (0, auth_1.getUserIdFromAuthHeader)(req.headers.authorization),
            };
        },
    }));
    app.get("/", (_req, res) => {
        res.json({
            message: "Financy API running 🚀",
        });
    });
    app.get("/debug-auth", (req, res) => {
        res.json({
            authorization: req.headers.authorization ?? null,
            userId: (0, auth_1.getUserIdFromAuthHeader)(req.headers.authorization),
        });
    });
    app.listen(3333, () => {
        console.log("Server running on http://localhost:3333");
        console.log("GraphQL running on http://localhost:3333/graphql");
    });
}
bootstrap();
