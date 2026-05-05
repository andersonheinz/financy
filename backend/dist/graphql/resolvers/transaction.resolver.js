"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.transactionResolvers = void 0;
exports.transactionResolvers = {
    Query: {
        transactions: async (_parent, _args, ctx) => {
            if (!ctx.userId) {
                throw new Error("Unauthorized");
            }
            return ctx.prisma.transaction.findMany({
                where: {
                    userId: ctx.userId,
                },
                include: {
                    category: true,
                },
                orderBy: {
                    date: "desc",
                },
            });
        },
    },
    Mutation: {
        createTransaction: async (_parent, { input }, ctx) => {
            if (!ctx.userId) {
                throw new Error("Unauthorized");
            }
            const title = input.title.trim();
            if (!title) {
                throw new Error("Transaction title is required");
            }
            if (input.amount <= 0) {
                throw new Error("Amount must be greater than zero");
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
                    title,
                    type: input.type,
                    amount: input.amount,
                    description: input.description ?? null,
                    date: new Date(input.date),
                    categoryId: input.categoryId,
                    userId: ctx.userId,
                },
                include: {
                    category: true,
                },
            });
        },
        updateTransaction: async (_parent, { id, input }, ctx) => {
            if (!ctx.userId) {
                throw new Error("Unauthorized");
            }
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
            if (input.amount !== undefined && input.amount <= 0) {
                throw new Error("Amount must be greater than zero");
            }
            const nextTitle = input.title?.trim();
            return ctx.prisma.transaction.update({
                where: { id },
                data: {
                    ...(nextTitle !== undefined ? { title: nextTitle } : {}),
                    ...(input.type !== undefined ? { type: input.type } : {}),
                    ...(input.amount !== undefined ? { amount: input.amount } : {}),
                    ...(input.description !== undefined
                        ? { description: input.description }
                        : {}),
                    ...(input.date !== undefined ? { date: new Date(input.date) } : {}),
                    ...(input.categoryId !== undefined
                        ? { categoryId: input.categoryId }
                        : {}),
                },
                include: {
                    category: true,
                },
            });
        },
        deleteTransaction: async (_parent, { id }, ctx) => {
            if (!ctx.userId) {
                throw new Error("Unauthorized");
            }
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
