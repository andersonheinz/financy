import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import {
  CREATE_TRANSACTION_MUTATION,
  DELETE_TRANSACTION_MUTATION,
} from "../graphql/mutations";
import { CATEGORIES_QUERY, TRANSACTIONS_QUERY } from "../graphql/queries";
import type {
  CategoriesQueryData,
  Category,
  CreateTransactionMutationData,
  CreateTransactionMutationVariables,
  DeleteTransactionMutationData,
  DeleteTransactionMutationVariables,
  Transaction,
  TransactionsQueryData,
} from "../types/graphql";

export function TransactionSection() {
  const [title, setTitle] = useState("");
  const [type, setType] = useState<"INCOME" | "EXPENSE">("INCOME");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");

  const { data, loading, refetch } =
    useQuery<TransactionsQueryData>(TRANSACTIONS_QUERY);
  const { data: categoriesData } =
    useQuery<CategoriesQueryData>(CATEGORIES_QUERY);

  const [createTransaction] = useMutation<
    CreateTransactionMutationData,
    CreateTransactionMutationVariables
  >(CREATE_TRANSACTION_MUTATION);

  const [deleteTransaction] = useMutation<
    DeleteTransactionMutationData,
    DeleteTransactionMutationVariables
  >(DELETE_TRANSACTION_MUTATION);

  const transactions: Transaction[] = data?.transactions ?? [];
  const categories: Category[] = categoriesData?.categories ?? [];

  async function handleCreateTransaction() {
    if (!title.trim() || !amount || !categoryId) return;

    await createTransaction({
      variables: {
        input: {
          title,
          type,
          amount: Number(amount),
          description: description || null,
          date: new Date().toISOString(),
          categoryId,
        },
      },
    });

    setTitle("");
    setAmount("");
    setDescription("");
    setCategoryId("");
    setType("INCOME");

    await refetch();
  }

  async function handleDeleteTransaction(id: string) {
    await deleteTransaction({
      variables: { id },
    });

    await refetch();
  }

  return (
    <section className="rounded-2xl bg-slate-900 p-6 shadow-xl">
      <h2 className="mb-4 text-xl font-bold">Transações</h2>

      <div className="mb-6 grid gap-3 md:grid-cols-2">
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Título"
          className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none"
        />

        <input
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          type="number"
          placeholder="Valor"
          className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none"
        />

        <select
          value={type}
          onChange={(e) => setType(e.target.value as "INCOME" | "EXPENSE")}
          className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none"
        >
          <option value="INCOME">Receita</option>
          <option value="EXPENSE">Despesa</option>
        </select>

        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none"
        >
          <option value="">Selecione a categoria</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>

        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descrição"
          className="md:col-span-2 rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none"
        />

        <button
          onClick={handleCreateTransaction}
          className="rounded-xl bg-cyan-500 px-4 py-3 font-semibold text-slate-950"
        >
          Adicionar transação
        </button>
      </div>

      {loading ? (
        <p className="text-slate-400">Carregando...</p>
      ) : (
        <div className="space-y-3">
          {transactions.map((transaction) => (
            <div
              key={transaction.id}
              className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-800 px-4 py-4 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <h3 className="font-semibold">{transaction.title}</h3>
                <p className="text-sm text-slate-400">
                  {transaction.category.name}
                </p>
                {transaction.description && (
                  <p className="text-sm text-slate-500">
                    {transaction.description}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-4">
                <span
                  className={
                    transaction.type === "INCOME"
                      ? "font-semibold text-green-400"
                      : "font-semibold text-red-400"
                  }
                >
                  R$ {transaction.amount.toFixed(2)}
                </span>

                <button
                  onClick={() => handleDeleteTransaction(transaction.id)}
                  className="text-sm text-red-400"
                >
                  Excluir
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
