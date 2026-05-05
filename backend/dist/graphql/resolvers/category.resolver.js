"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.categoryResolvers = void 0;
exports.categoryResolvers = {
    Query: {
        categories: async (_parent, _args, ctx) => {
            if (!ctx.userId) {
                throw new Error("Unauthorized");
            }
            return ctx.prisma.category.findMany({
                where: {
                    userId: ctx.userId,
                },
                orderBy: {
                    createdAt: "desc",
                },
            });
        },
    },
    Mutation: {
        createCategory: async (_parent, { input }, ctx) => {
            if (!ctx.userId) {
                throw new Error("Unauthorized");
            }
            const name = input.name.trim();
            if (!name) {
                throw new Error("Category name is required");
            }
            const existingCategory = await ctx.prisma.category.findFirst({
                where: {
                    userId: ctx.userId,
                    name,
                },
            });
            if (existingCategory) {
                throw new Error("Category already exists");
            }
            return ctx.prisma.category.create({
                data: {
                    name,
                    color: input.color ?? null,
                    userId: ctx.userId,
                },
            });
        },
        updateCategory: async (_parent, { id, input }, ctx) => {
            if (!ctx.userId) {
                throw new Error("Unauthorized");
            }
            const category = await ctx.prisma.category.findFirst({
                where: {
                    id,
                    userId: ctx.userId,
                },
            });
            if (!category) {
                throw new Error("Category not found");
            }
            const nextName = input.name?.trim();
            if (nextName) {
                const duplicateCategory = await ctx.prisma.category.findFirst({
                    where: {
                        userId: ctx.userId,
                        name: nextName,
                        NOT: {
                            id,
                        },
                    },
                });
                if (duplicateCategory) {
                    throw new Error("Category already exists");
                }
            }
            return ctx.prisma.category.update({
                where: { id },
                data: {
                    ...(nextName !== undefined ? { name: nextName } : {}),
                    ...(input.color !== undefined ? { color: input.color } : {}),
                },
            });
        },
        deleteCategory: async (_parent, { id }, ctx) => {
            if (!ctx.userId) {
                throw new Error("Unauthorized");
            }
            const category = await ctx.prisma.category.findFirst({
                where: {
                    id,
                    userId: ctx.userId,
                },
            });
            if (!category) {
                throw new Error("Category not found");
            }
            const linkedTransactions = await ctx.prisma.transaction.count({
                where: {
                    categoryId: id,
                    userId: ctx.userId,
                },
            });
            if (linkedTransactions > 0) {
                throw new Error("Category has linked transactions");
            }
            await ctx.prisma.category.delete({
                where: { id },
            });
            return true;
        },
    },
};
