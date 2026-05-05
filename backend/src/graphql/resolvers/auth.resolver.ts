import bcrypt from "bcryptjs";
import { signToken } from "../../lib/jwt";
import { GraphQLContext } from "../../types/context";

type RegisterArgs = {
  input: {
    name: string;
    email: string;
    password: string;
  };
};

type LoginArgs = {
  input: {
    email: string;
    password: string;
  };
};

type UpdateUserArgs = {
  input: {
    name: string;
  };
};

export const authResolvers = {
  Query: {
    me: async (_parent: unknown, _args: unknown, ctx: GraphQLContext) => {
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
    register: async (
      _parent: unknown,
      { input }: RegisterArgs,
      ctx: GraphQLContext,
    ) => {
      const email = input.email.trim().toLowerCase();

      const existingUser = await ctx.prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        throw new Error("Email already in use");
      }

      const passwordHash = await bcrypt.hash(input.password, 10);

      const user = await ctx.prisma.user.create({
        data: {
          name: input.name.trim(),
          email,
          passwordHash,
        },
      });

      const token = signToken({
        sub: user.id,
        email: user.email,
      });

      return {
        token,
        user,
      };
    },

    login: async (
      _parent: unknown,
      { input }: LoginArgs,
      ctx: GraphQLContext,
    ) => {
      const email = input.email.trim().toLowerCase();

      const user = await ctx.prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        throw new Error("Invalid credentials");
      }

      const passwordMatches = await bcrypt.compare(
        input.password,
        user.passwordHash,
      );

      if (!passwordMatches) {
        throw new Error("Invalid credentials");
      }

      const token = signToken({
        sub: user.id,
        email: user.email,
      });

      return {
        token,
        user,
      };
    },
    updateUser: async (
      _parent: unknown,
      { input }: UpdateUserArgs,
      ctx: GraphQLContext,
    ) => {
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
