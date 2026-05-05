import {
  ChevronRight,
  CircleArrowDown,
  CircleArrowUp,
  Loader,
  Plus,
  Tags,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useMemo } from "react";
import { useQuery } from "@apollo/client/react";

import { BigNumbersCard } from "@/components/BigNumbersCard";
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { TRANSACTIONS_QUERY, CATEGORIES_QUERY } from "@/graphql/queries";
import type {
  CategoriesQueryData,
  Transaction,
  TransactionsQueryData,
} from "@/types/graphql";
import { formatCurrencyValue } from "@/utils/currencyFormatter";
import { formatDateBR } from "@/utils/datesFormatter";
import { TransactionDialog } from "@/components/TransactionDialog";

function getCurrentMonthTransactions(transactions: Transaction[]) {
  const now = new Date();

  return transactions.filter((transaction) => {
    const transactionDate = new Date(transaction.date);

    return (
      transactionDate.getMonth() === now.getMonth() &&
      transactionDate.getFullYear() === now.getFullYear()
    );
  });
}

function getCategoryColorClass(color?: string | null) {
  const normalizedColor = color || "green";

  const classes: Record<string, string> = {
    green: "bg-green-light text-green-dark",
    blue: "bg-blue-light text-blue-dark",
    purple: "bg-purple-light text-purple-dark",
    pink: "bg-pink-light text-pink-dark",
    red: "bg-red-light text-red-dark",
    orange: "bg-orange-light text-orange-dark",
    yellow: "bg-yellow-light text-yellow-dark",
  };

  return classes[normalizedColor] ?? "bg-gray-100 text-gray-700";
}

function getCategoryIconClass(color?: string | null) {
  const normalizedColor = color || "green";

  const classes: Record<string, string> = {
    green: "bg-green-light text-green-base",
    blue: "bg-blue-light text-blue-base",
    purple: "bg-purple-light text-purple-base",
    pink: "bg-pink-light text-pink-base",
    red: "bg-red-light text-red-base",
    orange: "bg-orange-light text-orange-base",
    yellow: "bg-yellow-light text-yellow-base",
  };

  return classes[normalizedColor] ?? "bg-gray-100 text-gray-600";
}

export function Dashboard() {
  const {
    data: transactionsData,
    loading: transactionsLoading,
    refetch: refetchTransactions,
  } = useQuery<TransactionsQueryData>(TRANSACTIONS_QUERY, {
    fetchPolicy: "network-only",
  });

  const {
    data: categoriesData,
    loading: categoriesLoading,
    refetch: refetchCategories,
  } = useQuery<CategoriesQueryData>(CATEGORIES_QUERY, {
    fetchPolicy: "network-only",
  });

  const loading = transactionsLoading || categoriesLoading;

  const transactions = transactionsData?.transactions ?? [];
  const categories = categoriesData?.categories ?? [];

  const recentTransactions = transactions.slice(0, 5);

  const bigNumbers = useMemo(() => {
    const totalBalance = transactions.reduce((acc, transaction) => {
      return transaction.type === "INCOME"
        ? acc + transaction.value
        : acc - transaction.value;
    }, 0);

    const currentMonthTransactions = getCurrentMonthTransactions(transactions);

    const monthIncome = currentMonthTransactions
      .filter((transaction) => transaction.type === "INCOME")
      .reduce((acc, transaction) => acc + transaction.value, 0);

    const monthExpenses = currentMonthTransactions
      .filter((transaction) => transaction.type === "EXPENSE")
      .reduce((acc, transaction) => acc + transaction.value, 0);

    return {
      totalBalance,
      monthIncome,
      monthExpenses,
    };
  }, [transactions]);

  const categorySummary = useMemo(() => {
    return categories.map((category) => {
      const categoryTransactions = transactions.filter(
        (transaction) => transaction.category.id === category.id,
      );

      const balance = categoryTransactions.reduce((acc, transaction) => {
        return transaction.type === "INCOME"
          ? acc + transaction.value
          : acc - transaction.value;
      }, 0);

      return {
        ...category,
        transactionsCount: categoryTransactions.length,
        balance,
      };
    });
  }, [categories, transactions]);

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        <BigNumbersCard
          icon={Wallet}
          iconClassName="text-purple-base"
          title="saldo total"
          value={formatCurrencyValue(bigNumbers.totalBalance)}
          loading={loading}
        />

        <BigNumbersCard
          icon={CircleArrowUp}
          iconClassName="text-brand-base"
          title="receitas do mês"
          value={formatCurrencyValue(bigNumbers.monthIncome)}
          loading={loading}
        />

        <BigNumbersCard
          icon={CircleArrowDown}
          iconClassName="text-red-base"
          title="despesas do mês"
          value={formatCurrencyValue(bigNumbers.monthExpenses)}
          loading={loading}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead colSpan={2} className="pl-6 text-left uppercase">
                  transações recentes
                </TableHead>

                <TableHead className="pr-3 text-right text-sm font-medium text-brand-base">
                  <Link
                    to="/transactions"
                    className="flex items-center justify-end gap-1"
                  >
                    Ver todas
                    <ChevronRight className="h-5 w-5" />
                  </Link>
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading && (
                <TableRow>
                  <TableCell colSpan={3} className="relative py-7">
                    <span className="absolute left-1/2 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-500">
                      <Loader className="h-5 w-5 animate-spin text-gray-400" />
                    </span>
                  </TableCell>
                </TableRow>
              )}

              {!loading && recentTransactions.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3}>
                    <span className="text-sm font-medium italic text-gray-500">
                      Nenhuma transação encontrada
                    </span>
                  </TableCell>
                </TableRow>
              )}

              {!loading &&
                recentTransactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell className="flex items-center gap-4 pl-6 text-left">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-lg ${getCategoryIconClass(
                          transaction.category.color,
                        )}`}
                      >
                        <Tags className="h-4 w-4" />
                      </div>

                      <div className="flex flex-col items-start">
                        <span className="text-base font-medium text-gray-800">
                          {transaction.description}
                        </span>
                        <span className="text-sm text-gray-600">
                          {formatDateBR(transaction.date)}
                        </span>
                      </div>
                    </TableCell>

                    <TableCell className="text-sm text-gray-600">
                      <Button
                        variant="tagButton"
                        size="tag"
                        className={getCategoryColorClass(
                          transaction.category.color,
                        )}
                      >
                        {transaction.category.title}
                      </Button>
                    </TableCell>

                    <TableCell className="flex items-center justify-end gap-2 pr-6 text-sm font-semibold text-gray-800">
                      {transaction.type === "EXPENSE"
                        ? `- ${formatCurrencyValue(transaction.value)}`
                        : `+ ${formatCurrencyValue(transaction.value)}`}

                      {transaction.type === "INCOME" ? (
                        <CircleArrowUp className="h-4 w-4 text-green-base" />
                      ) : (
                        <CircleArrowDown className="h-4 w-4 text-red-base" />
                      )}
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>

            <TransactionDialog
              availableCategories={categories}
              refetch={async () => {
                await Promise.all([refetchTransactions(), refetchCategories()]);
              }}
            >
              <TableFooter className="cursor-pointer bg-transparent text-brand-base transition-colors duration-200 hover:bg-brand-base hover:text-white">
                <TableRow>
                  <TableCell colSpan={3}>
                    <div className="flex items-center justify-center gap-1 text-sm font-medium">
                      <Plus className="h-5 w-5" />
                      <span>Nova transação</span>
                    </div>
                  </TableCell>
                </TableRow>
              </TableFooter>
            </TransactionDialog>
          </Table>
        </div>

        <div className="lg:col-span-1">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead colSpan={2} className="pl-6 text-left uppercase">
                  categorias
                </TableHead>

                <TableHead className="pr-6 text-right text-sm font-medium text-brand-base">
                  <Link
                    to="/categories"
                    className="flex items-center justify-end gap-1"
                  >
                    Gerenciar
                    <ChevronRight className="h-5 w-5" />
                  </Link>
                </TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading && (
                <TableRow>
                  <TableCell colSpan={3} className="relative py-7">
                    <span className="absolute left-1/2 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-500">
                      <Loader className="h-5 w-5 animate-spin text-gray-400" />
                    </span>
                  </TableCell>
                </TableRow>
              )}

              {!loading && categorySummary.length === 0 && (
                <TableRow>
                  <TableCell colSpan={3}>
                    <span className="text-sm font-medium italic text-gray-500">
                      Nenhuma categoria encontrada
                    </span>
                  </TableCell>
                </TableRow>
              )}

              {!loading &&
                categorySummary.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell className="pl-6 text-left">
                      <Button
                        variant="tagButton"
                        size="tag"
                        className={getCategoryColorClass(category.color)}
                      >
                        {category.title}
                      </Button>
                    </TableCell>

                    <TableCell className="text-sm text-gray-600">
                      {category.transactionsCount === 1
                        ? "1 item"
                        : `${category.transactionsCount} itens`}
                    </TableCell>

                    <TableCell className="pr-6 text-right text-sm font-semibold text-gray-800">
                      {formatCurrencyValue(category.balance)}
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
}
