import { useState } from "react";
import { useMutation, useQuery } from "@apollo/client/react";
import {
  CREATE_CATEGORY_MUTATION,
  DELETE_CATEGORY_MUTATION,
} from "../graphql/mutations";
import { CATEGORIES_QUERY } from "../graphql/queries";
import type {
  CategoriesQueryData,
  Category,
  CreateCategoryMutationData,
  CreateCategoryMutationVariables,
  DeleteCategoryMutationData,
  DeleteCategoryMutationVariables,
} from "../types/graphql";

export function CategorySection() {
  const [name, setName] = useState("");
  const [color, setColor] = useState("#22c55e");

  const { data, loading, refetch } =
    useQuery<CategoriesQueryData>(CATEGORIES_QUERY);

  const [createCategory] = useMutation<
    CreateCategoryMutationData,
    CreateCategoryMutationVariables
  >(CREATE_CATEGORY_MUTATION);

  const [deleteCategory] = useMutation<
    DeleteCategoryMutationData,
    DeleteCategoryMutationVariables
  >(DELETE_CATEGORY_MUTATION);

  async function handleCreateCategory() {
    if (!name.trim()) return;

    await createCategory({
      variables: {
        input: {
          name,
          color,
        },
      },
    });

    setName("");
    await refetch();
  }

  async function handleDeleteCategory(id: string) {
    await deleteCategory({
      variables: { id },
    });

    await refetch();
  }

  const categories: Category[] = data?.categories ?? [];

  return (
    <section className="rounded-2xl bg-slate-900 p-6 shadow-xl">
      <h2 className="mb-4 text-xl font-bold">Categorias</h2>

      <div className="mb-4 flex flex-col gap-3 md:flex-row">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nova categoria"
          className="flex-1 rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 outline-none"
        />

        <input
          value={color}
          onChange={(e) => setColor(e.target.value)}
          type="color"
          className="h-12 w-20 rounded-xl border border-slate-700 bg-slate-800 px-2 py-2"
        />

        <button
          onClick={handleCreateCategory}
          className="rounded-xl bg-cyan-500 px-4 py-3 font-semibold text-slate-950"
        >
          Adicionar
        </button>
      </div>

      {loading ? (
        <p className="text-slate-400">Carregando...</p>
      ) : (
        <div className="space-y-3">
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-800 px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <span
                  className="h-4 w-4 rounded-full"
                  style={{ backgroundColor: category.color || "#64748b" }}
                />
                <span>{category.name}</span>
              </div>

              <button
                onClick={() => handleDeleteCategory(category.id)}
                className="text-sm text-red-400"
              >
                Excluir
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
