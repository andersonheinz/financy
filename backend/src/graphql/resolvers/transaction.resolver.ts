import { GraphQLContext } from "../../types/context";

type CreateTransactionArgs = {
  input: {
    type: "INCOME" | "EXPENSE";
    description: string;
    date: string;
    value: number;
    categoryId: string;
  };
};

type UpdateTransactionArgs = {
  id: string;
  input: {
    type?: "INCOME" | "EXPENSE";
    description?: string;
    date?: string;
    value?: number;
    categoryId?: string;
  };
};

export const transactionResolvers = {
  Query: {
    transactions: async (
      _parent: unknown,
      _args: unknown,
      ctx: GraphQLContext,
    ) => {
      if (!ctx.userId) throw new Error("Unauthorized");

      return ctx.prisma.transaction.findMany({
        where: { userId: ctx.userId },
        include: { category: true },
        orderBy: { date: "desc" },
      });
    },
  },

  Mutation: {
    createTransaction: async (
      _parent: unknown,
      { input }: CreateTransactionArgs,
      ctx: GraphQLContext,
    ) => {
      if (!ctx.userId) throw new Error("Unauthorized");

      const description = input.description.trim();

      if (!description) {
        throw new Error("Transaction description is required");
      }

      if (input.value <= 0) {
        throw new Error("Value must be greater than zero");
      }

      const category = await ctx.prisma.category.findFirst({
        where: {
          id: input.categoryId,
          userId: ctx.userId,
        },
      });

      if (!category) {
        throw new Error("Invalid category");
      }

      return ctx.prisma.transaction.create({
        data: {
          type: input.type,
          description,
          date: new Date(input.date),
          value: input.value,
          categoryId: input.categoryId,
          userId: ctx.userId,
        },
        include: {
          category: true,
        },
      });
    },

    updateTransaction: async (
      _parent: unknown,
      { id, input }: UpdateTransactionArgs,
      ctx: GraphQLContext,
    ) => {
      if (!ctx.userId) throw new Error("Unauthorized");

      const transaction = await ctx.prisma.transaction.findFirst({
        where: {
          id,
          userId: ctx.userId,
        },
      });

      if (!transaction) {
        throw new Error("Transaction not found");
      }

      if (input.categoryId) {
        const category = await ctx.prisma.category.findFirst({
          where: {
            id: input.categoryId,
            userId: ctx.userId,
          },
        });

        if (!category) {
          throw new Error("Invalid category");
        }
      }

      if (input.value !== undefined && input.value <= 0) {
        throw new Error("Value must be greater than zero");
      }

      const nextDescription = input.description?.trim();

      return ctx.prisma.transaction.update({
        where: { id },
        data: {
          ...(input.type !== undefined ? { type: input.type } : {}),
          ...(nextDescription !== undefined
            ? { description: nextDescription }
            : {}),
          ...(input.date !== undefined ? { date: new Date(input.date) } : {}),
          ...(input.value !== undefined ? { value: input.value } : {}),
          ...(input.categoryId !== undefined
            ? { categoryId: input.categoryId }
            : {}),
        },
        include: {
          category: true,
        },
      });
    },

    deleteTransaction: async (
      _parent: unknown,
      { id }: { id: string },
      ctx: GraphQLContext,
    ) => {
      if (!ctx.userId) throw new Error("Unauthorized");

      const transaction = await ctx.prisma.transaction.findFirst({
        where: {
          id,
          userId: ctx.userId,
        },
      });

      if (!transaction) {
        throw new Error("Transaction not found");
      }

      await ctx.prisma.transaction.delete({
        where: { id },
      });

      return true;
    },
  },
};
