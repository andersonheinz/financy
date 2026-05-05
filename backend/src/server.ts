import "dotenv/config";
import express from "express";
import cors from "cors";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express5";
import { prisma } from "./lib/prisma";
import { getUserIdFromAuthHeader } from "./middlewares/auth";
import { typeDefs } from "./graphql/typeDefs";
import { resolvers } from "./graphql/resolvers";
import { GraphQLContext } from "./types/context";

async function bootstrap() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  const apolloServer = new ApolloServer<GraphQLContext>({
    typeDefs,
    resolvers,
  });

  await apolloServer.start();

  app.use(
    "/graphql",
    expressMiddleware(apolloServer, {
      context: async ({ req }) => {
        console.log("authorization header:", req.headers.authorization);

        return {
          prisma,
          userId: getUserIdFromAuthHeader(req.headers.authorization),
        };
      },
    }),
  );

  app.get("/", (_req, res) => {
    res.json({
      message: "Financy API running 🚀",
    });
  });

  app.get("/debug-auth", (req, res) => {
    res.json({
      authorization: req.headers.authorization ?? null,
      userId: getUserIdFromAuthHeader(req.headers.authorization),
    });
  });

  app.listen(3333, () => {
    console.log("Server running on http://localhost:3333");
    console.log("GraphQL running on http://localhost:3333/graphql");
  });
}

bootstrap();
