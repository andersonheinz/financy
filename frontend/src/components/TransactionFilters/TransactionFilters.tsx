import { Search } from "lucide-react";

import {
  DateInput,
  FormField,
  SelectInput,
  TextInput,
} from "@/components/FormField";
import type { Category } from "@/types/graphql";

export type TransactionFilterValues = {
  description: string;
  type: "" | "INCOME" | "EXPENSE";
  categoryId: string;
  date: string;
};

type TransactionFiltersProps = {
  availableCategories: Category[];
  filters: TransactionFilterValues;
  onChangeFilters: (filters: TransactionFilterValues) => void;
};

export function TransactionFilters({
  availableCategories,
  filters,
  onChangeFilters,
}: TransactionFiltersProps) {
  function updateFilter<K extends keyof TransactionFilterValues>(
    field: K,
    value: TransactionFilterValues[K],
  ) {
    onChangeFilters({
      ...filters,
      [field]: value,
    });
  }

  return (
    <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-white px-6 pb-6 pt-5 md:grid-cols-2 lg:grid-cols-4">
      <FormField label="Buscar" icon={Search}>
        <TextInput
          hasIcon
          type="text"
          placeholder="Buscar por descrição"
          value={filters.description}
          onChange={(event) => updateFilter("description", event.target.value)}
        />
      </FormField>

      <FormField label="Tipo">
        <SelectInput
          value={filters.type}
          onChange={(event) =>
            updateFilter(
              "type",
              event.target.value as TransactionFilterValues["type"],
            )
          }
          options={[
            { label: "Todos", value: "" },
            { label: "Receita", value: "INCOME" },
            { label: "Despesa", value: "EXPENSE" },
          ]}
        />
      </FormField>

      <FormField label="Categoria">
        <SelectInput
          value={filters.categoryId}
          onChange={(event) => updateFilter("categoryId", event.target.value)}
          options={[
            { label: "Todas", value: "" },
            ...availableCategories.map((category) => ({
              label: category.title,
              value: category.id,
            })),
          ]}
        />
      </FormField>

      <FormField label="Data">
        <DateInput
          value={filters.date}
          onChange={(event) => updateFilter("date", event.target.value)}
        />
      </FormField>
    </div>
  );
}
