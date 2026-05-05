import { useMemo } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import { ArrowUpDown, SquarePen, Plus, Tag, Tags, Trash } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { CATEGORIES_QUERY, TRANSACTIONS_QUERY } from "@/graphql/queries";
import { DELETE_CATEGORY_MUTATION } from "@/graphql/mutations";
import type {
  CategoriesQueryData,
  Category,
  DeleteCategoryMutationData,
  DeleteCategoryMutationVariables,
  TransactionsQueryData,
} from "@/types/graphql";
import { cn } from "@/lib/utils";

import { CategoryDialog } from "@/components/CategoryDialog";
import { getIconByName } from "@/utils/icons";

type CategoryWithCount = Category & {
  transactionsCount: number;
};

function getCategoryColorClass(color?: string | null) {
  const classes: Record<string, string> = {
    green: "bg-green-light text-green-dark",
    blue: "bg-blue-light text-blue-dark",
    purple: "bg-purple-light text-purple-dark",
    pink: "bg-pink-light text-pink-dark",
    red: "bg-red-light text-red-dark",
    orange: "bg-orange-light text-orange-dark",
    yellow: "bg-yellow-light text-yellow-dark",
  };

  return classes[color || ""] ?? "bg-gray-100 text-gray-700";
}

function getCategoryIconClass(color?: string | null) {
  const classes: Record<string, string> = {
    green: "bg-green-light text-green-base",
    blue: "bg-blue-light text-blue-base",
    purple: "bg-purple-light text-purple-base",
    pink: "bg-pink-light text-pink-base",
    red: "bg-red-light text-red-base",
    orange: "bg-orange-light text-orange-base",
    yellow: "bg-yellow-light text-yellow-base",
  };

  return classes[color || ""] ?? "bg-gray-100 text-gray-600";
}

function formatTransactionsAmount(amount: number) {
  return amount === 1 ? "1 item" : `${amount} itens`;
}

type MostUsedCategoryIconProps = {
  iconName?: string;
  color?: string;
};

function getIconColorClass(color?: string | null) {
  const classes: Record<string, string> = {
    green: "text-green-base",
    blue: "text-blue-base",
    purple: "text-purple-base",
    pink: "text-pink-base",
    red: "text-red-base",
    orange: "text-orange-base",
    yellow: "text-yellow-base",
  };

  return classes[color || ""] ?? "text-brand-base";
}

function MostUsedCategoryIcon({ iconName, color }: MostUsedCategoryIconProps) {
  const Icon = getIconByName(iconName || "tag");

  return <Icon className={cn("h-8 w-8", getIconColorClass(color))} />;
}

export function Categories() {
  const {
    data: categoriesData,
    loading: categoriesLoading,
    refetch: refetchCategories,
  } = useQuery<CategoriesQueryData>(CATEGORIES_QUERY, {
    fetchPolicy: "network-only",
  });

  const {
    data: transactionsData,
    loading: transactionsLoading,
    refetch: refetchTransactions,
  } = useQuery<TransactionsQueryData>(TRANSACTIONS_QUERY, {
    fetchPolicy: "network-only",
  });

  const [deleteCategory, { loading: deleteLoading }] = useMutation<
    DeleteCategoryMutationData,
    DeleteCategoryMutationVariables
  >(DELETE_CATEGORY_MUTATION);

  const loading = categoriesLoading || transactionsLoading;

  const categories = categoriesData?.categories ?? [];
  const transactions = transactionsData?.transactions ?? [];

  const categoriesWithCount = useMemo<CategoryWithCount[]>(() => {
    return categories.map((category) => ({
      ...category,
      transactionsCount: transactions.filter(
        (transaction) => transaction.category.id === category.id,
      ).length,
    }));
  }, [categories, transactions]);

  const totalTransactions = transactions.length;

  const mostUsedCategory = useMemo(() => {
    const usedCategories = categoriesWithCount.filter(
      (category) => category.transactionsCount > 0,
    );

    if (usedCategories.length === 0) return null;

    return usedCategories.reduce((mostUsed, category) => {
      return category.transactionsCount > mostUsed.transactionsCount
        ? category
        : mostUsed;
    }, usedCategories[0]);
  }, [categoriesWithCount]);

  async function handleDeleteCategory(category: CategoryWithCount) {
    if (category.transactionsCount > 0) {
      toast.error("Não é possível excluir uma categoria com transações.");
      return;
    }

    try {
      await deleteCategory({
        variables: {
          id: category.id,
        },
      });

      await Promise.all([refetchCategories(), refetchTransactions()]);
      toast.success("Categoria excluída com sucesso!");
    } catch (error) {
      console.error(error);
      toast.error("Erro ao excluir categoria.");
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold text-gray-800">Categorias</h1>
          <span className="text-base leading-6 text-gray-600">
            Organize suas transações por categorias
          </span>
        </div>

        <CategoryDialog
          refetch={async () => {
            await Promise.all([refetchCategories(), refetchTransactions()]);
          }}
        >
          <Button className="w-fit px-3 py-2">
            <Plus />
            Nova categoria
          </Button>
        </CategoryDialog>
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="flex min-h-[106px] items-start gap-4 rounded-xl border border-gray-200 bg-white p-6">
          <Tag className="h-8 w-8 text-gray-700" />
          <div className="flex flex-col gap-2">
            <h2 className="text-[28px] font-bold leading-8 text-gray-800">
              {loading ? "..." : categories.length}
            </h2>
            <span className="text-xs font-medium uppercase text-gray-500">
              total de categorias
            </span>
          </div>
        </div>

        <div className="flex min-h-[106px] items-start gap-4 rounded-xl border border-gray-200 bg-white p-6">
          <ArrowUpDown className="h-8 w-8 text-purple-base" />
          <div className="flex flex-col gap-2">
            <h2 className="text-[28px] font-bold leading-8 text-gray-800">
              {loading ? "..." : totalTransactions}
            </h2>
            <span className="text-xs font-medium uppercase text-gray-500">
              total de transações
            </span>
          </div>
        </div>

        <div className="flex min-h-[106px] items-start gap-4 rounded-xl border border-gray-200 bg-white p-6">
          <MostUsedCategoryIcon
            iconName={mostUsedCategory?.iconName}
            color={mostUsedCategory?.color}
          />
          <div className="flex flex-col gap-2">
            <h2 className="text-[28px] font-bold leading-8 text-gray-800">
              {loading ? "..." : (mostUsedCategory?.title ?? "Nenhuma")}
            </h2>
            <span className="text-xs font-medium uppercase text-gray-500">
              categoria mais utilizada
            </span>
          </div>
        </div>
      </div>

      {loading && <p className="text-gray-500">Carregando categorias...</p>}

      {!loading && categoriesWithCount.length === 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm font-medium italic text-gray-500">
          Nenhuma categoria encontrada
        </div>
      )}

      {!loading && categoriesWithCount.length > 0 && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
          {categoriesWithCount.map((category) => (
            <div
              key={category.id}
              className="flex h-[226px] flex-col justify-between rounded-xl border border-gray-200 bg-white p-6"
            >
              <div className="flex items-start justify-between">
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-lg",
                    getCategoryIconClass(category.color),
                  )}
                >
                  {(() => {
                    const Icon = getIconByName(category.iconName);
                    return <Icon className="h-4 w-4" />;
                  })()}
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="iconButton"
                    size="icon"
                    className="text-danger"
                    disabled={deleteLoading}
                    onClick={() => handleDeleteCategory(category)}
                  >
                    <Trash />
                  </Button>

                  <CategoryDialog
                    category={category}
                    refetch={async () => {
                      await Promise.all([
                        refetchCategories(),
                        refetchTransactions(),
                      ]);
                    }}
                  >
                    <Button variant="iconButton" size="icon">
                      <SquarePen />
                    </Button>
                  </CategoryDialog>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <h2 className="text-base font-semibold text-gray-800">
                  {category.title}
                </h2>

                <p className="line-clamp-2 text-sm text-gray-600">
                  {category.description || "Sem descrição"}
                </p>
              </div>

              <div className="flex items-center justify-between">
                <span
                  className={cn(
                    "rounded-full px-3 py-1 text-sm font-medium",
                    getCategoryColorClass(category.color),
                  )}
                >
                  {category.title}
                </span>

                <span className="text-sm text-gray-600">
                  {formatTransactionsAmount(category.transactionsCount)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
