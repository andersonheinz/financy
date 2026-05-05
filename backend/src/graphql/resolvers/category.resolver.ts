import { GraphQLContext } from "../../types/context";

type CreateCategoryArgs = {
  input: {
    title: string;
    description?: string | null;
    iconName: string;
    color: string;
  };
};

type UpdateCategoryArgs = {
  id: string;
  input: {
    title?: string;
    description?: string | null;
    iconName?: string;
    color?: string;
  };
};

export const categoryResolvers = {
  Query: {
    categories: async (
      _parent: unknown,
      _args: unknown,
      ctx: GraphQLContext,
    ) => {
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
    createCategory: async (
      _parent: unknown,
      { input }: CreateCategoryArgs,
      ctx: GraphQLContext,
    ) => {
      if (!ctx.userId) {
        throw new Error("Unauthorized");
      }

      const title = input.title.trim();

      if (!title) {
        throw new Error("Category title is required");
      }

      const existingCategory = await ctx.prisma.category.findFirst({
        where: {
          userId: ctx.userId,
          title,
        },
      });

      if (existingCategory) {
        throw new Error("Category already exists");
      }

      return ctx.prisma.category.create({
        data: {
          title,
          description: input.description?.trim() || null,
          iconName: input.iconName,
          color: input.color,
          userId: ctx.userId,
        },
      });
    },

    updateCategory: async (
      _parent: unknown,
      { id, input }: UpdateCategoryArgs,
      ctx: GraphQLContext,
    ) => {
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

      const nextTitle = input.title?.trim();

      if (nextTitle) {
        const duplicateCategory = await ctx.prisma.category.findFirst({
          where: {
            userId: ctx.userId,
            title: nextTitle,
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
          ...(nextTitle !== undefined ? { title: nextTitle } : {}),
          ...(input.description !== undefined
            ? { description: input.description?.trim() || null }
            : {}),
          ...(input.iconName !== undefined ? { iconName: input.iconName } : {}),
          ...(input.color !== undefined ? { color: input.color } : {}),
        },
      });
    },

    deleteCategory: async (
      _parent: unknown,
      { id }: { id: string },
      ctx: GraphQLContext,
    ) => {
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
