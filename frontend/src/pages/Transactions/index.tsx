import { useMemo, useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import {
  CircleArrowDown,
  CircleArrowUp,
  Loader,
  Plus,
  SquarePen,
  Trash,
} from "lucide-react";
import { toast } from "sonner";

import { CategoryIconContainer } from "@/components/CategoryIconContainer";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CATEGORIES_QUERY, TRANSACTIONS_QUERY } from "@/graphql/queries";
import { DELETE_TRANSACTION_MUTATION } from "@/graphql/mutations";
import type {
  CategoriesQueryData,
  DeleteTransactionMutationData,
  DeleteTransactionMutationVariables,
  Transaction,
  TransactionsQueryData,
} from "@/types/graphql";
import { cn } from "@/lib/utils";
import { formatCurrencyValue } from "@/utils/currencyFormatter";
import { getIconByName } from "@/utils/icons";
import { TransactionDialog } from "@/components/TransactionDialog";
import {
  TransactionFilters,
  type TransactionFilterValues,
} from "@/components/TransactionFilters";
import { formatDateBR } from "@/utils/datesFormatter";

function getCategoryColorClass(color: string) {
  const classes: Record<string, string> = {
    green: "bg-green-light text-green-dark",
    blue: "bg-blue-light text-blue-dark",
    purple: "bg-purple-light text-purple-dark",
    pink: "bg-pink-light text-pink-dark",
    red: "bg-red-light text-red-dark",
    orange: "bg-orange-light text-orange-dark",
    yellow: "bg-yellow-light text-yellow-dark",
  };

  return classes[color] ?? "bg-gray-100 text-gray-700";
}

export function Transactions() {
  const [filters, setFilters] = useState<TransactionFilterValues>({
    description: "",
    type: "",
    categoryId: "",
    date: "",
  });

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

  const [deleteTransaction, { loading: deleteLoading }] = useMutation<
    DeleteTransactionMutationData,
    DeleteTransactionMutationVariables
  >(DELETE_TRANSACTION_MUTATION);

  const transactions = transactionsData?.transactions ?? [];
  const availableCategories = categoriesData?.categories ?? [];
  const loading = transactionsLoading || categoriesLoading;

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const matchesDescription = transaction.description
        .toLowerCase()
        .includes(filters.description.toLowerCase());

      const matchesType = filters.type
        ? transaction.type === filters.type
        : true;

      const matchesCategory = filters.categoryId
        ? transaction.category.id === filters.categoryId
        : true;

      const matchesDate = filters.date
        ? transaction.date.slice(0, 10) === filters.date
        : true;

      return (
        matchesDescription && matchesType && matchesCategory && matchesDate
      );
    });
  }, [transactions, filters]);

  async function refetchAll() {
    await Promise.all([refetchTransactions(), refetchCategories()]);
  }

  async function handleDeleteTransaction(transaction: Transaction) {
    try {
      await deleteTransaction({
        variables: {
          id: transaction.id,
        },
      });

      await refetchAll();
      toast.success("Transação excluída com sucesso!");
    } catch (error) {
      console.error(error);
      toast.error("Erro ao excluir transação.");
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="flex items-center justify-between">
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold text-gray-800">Transações</h1>
          <span className="text-base leading-6 text-gray-600">
            Gerencie todas as suas transações financeiras
          </span>
        </div>

        <TransactionDialog
          availableCategories={availableCategories}
          refetch={refetchAll}
        >
          <Button className="w-fit gap-2 px-3 py-2">
            <Plus />
            Nova transação
          </Button>
        </TransactionDialog>
      </header>

      <TransactionFilters
        availableCategories={availableCategories}
        filters={filters}
        onChangeFilters={setFilters}
      />

      {loading && (
        <div className="flex justify-center rounded-xl border border-gray-200 bg-white p-8">
          <Loader className="h-5 w-5 animate-spin text-gray-400" />
        </div>
      )}

      {!loading && filteredTransactions.length === 0 && (
        <div className="rounded-xl border border-gray-200 bg-white p-8 text-center text-sm font-medium italic text-gray-500">
          Nenhuma transação encontrada
        </div>
      )}

      {!loading && filteredTransactions.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow className="uppercase">
              <TableHead className="pl-6 text-left">Descrição</TableHead>
              <TableHead>Data</TableHead>
              <TableHead>Categoria</TableHead>
              <TableHead>Tipo</TableHead>
              <TableHead className="text-right">Valor</TableHead>
              <TableHead className="pr-6 text-right">Ações</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {filteredTransactions.map((transaction) => {
              const Icon = getIconByName(transaction.category.iconName);

              return (
                <TableRow key={transaction.id}>
                  <TableCell className="flex items-center gap-4 pl-6 text-left text-base font-medium text-gray-800">
                    <CategoryIconContainer
                      name=""
                      value={transaction.category.color}
                      type="icon"
                      color={transaction.category.color}
                      icon={Icon}
                      onChooseIcon={() => {}}
                    />
                    {transaction.description}
                  </TableCell>

                  <TableCell className="text-sm text-gray-600">
                    {formatDateBR(transaction.date)}
                  </TableCell>

                  <TableCell>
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

                  <TableCell
                    className={cn(
                      "flex items-center justify-center gap-2 font-medium",
                      transaction.type === "INCOME" && "text-green-dark",
                      transaction.type === "EXPENSE" && "text-red-dark",
                    )}
                  >
                    {transaction.type === "INCOME" ? (
                      <CircleArrowUp className="h-4 w-4 text-green-base" />
                    ) : (
                      <CircleArrowDown className="h-4 w-4 text-red-base" />
                    )}

                    {transaction.type === "INCOME" ? "Entrada" : "Saída"}
                  </TableCell>

                  <TableCell className="text-right text-sm font-semibold text-gray-800">
                    {transaction.type === "EXPENSE"
                      ? `- ${formatCurrencyValue(transaction.value)}`
                      : `+ ${formatCurrencyValue(transaction.value)}`}
                  </TableCell>

                  <TableCell className="flex items-center justify-end gap-2 pr-6 text-right">
                    <Button
                      variant="iconButton"
                      size="icon"
                      className="text-danger"
                      disabled={deleteLoading}
                      onClick={() => handleDeleteTransaction(transaction)}
                    >
                      <Trash />
                    </Button>

                    <TransactionDialog
                      transaction={transaction}
                      availableCategories={availableCategories}
                      refetch={refetchAll}
                    >
                      <Button variant="iconButton" size="icon">
                        <SquarePen />
                      </Button>
                    </TransactionDialog>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}
    </div>
  );
}
