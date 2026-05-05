import { useEffect, useState } from "react";
import { useMutation } from "@apollo/client/react";
import { CircleArrowDown, CircleArrowUp } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  CurrencyInput,
  DateInput,
  FormField,
  SelectInput,
  TextInput,
} from "@/components/FormField";
import {
  CREATE_TRANSACTION_MUTATION,
  UPDATE_TRANSACTION_MUTATION,
} from "@/graphql/mutations";
import type {
  Category,
  CreateTransactionMutationData,
  CreateTransactionMutationVariables,
  Transaction,
  UpdateTransactionMutationData,
  UpdateTransactionMutationVariables,
} from "@/types/graphql";
import { cn } from "@/lib/utils";

type TransactionDialogProps = {
  transaction?: Transaction;
  availableCategories: Category[];
  children: React.ReactNode;
  refetch: () => void | Promise<unknown>;
};

type TransactionFormData = {
  type: "INCOME" | "EXPENSE";
  description: string;
  date: string;
  value: number;
  categoryId: string;
};

function formatDateInputValue(date: string) {
  return new Date(date).toISOString().split("T")[0];
}

export function TransactionDialog({
  transaction,
  availableCategories,
  children,
  refetch,
}: TransactionDialogProps) {
  const [open, setOpen] = useState(false);

  const [formData, setFormData] = useState<TransactionFormData>({
    type: "EXPENSE",
    description: "",
    date: formatDateInputValue(new Date().toISOString()),
    value: 0,
    categoryId: "",
  });

  const [createTransaction, { loading: createLoading }] = useMutation<
    CreateTransactionMutationData,
    CreateTransactionMutationVariables
  >(CREATE_TRANSACTION_MUTATION);

  const [updateTransaction, { loading: updateLoading }] = useMutation<
    UpdateTransactionMutationData,
    UpdateTransactionMutationVariables
  >(UPDATE_TRANSACTION_MUTATION);

  const loading = createLoading || updateLoading;

  function handleChange<K extends keyof TransactionFormData>(
    field: K,
    value: TransactionFormData[K],
  ) {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  useEffect(() => {
    if (!open) return;

    if (transaction) {
      setFormData({
        type: transaction.type,
        description: transaction.description,
        date: formatDateInputValue(transaction.date),
        value: transaction.value,
        categoryId: transaction.category.id,
      });

      return;
    }

    setFormData({
      type: "EXPENSE",
      description: "",
      date: formatDateInputValue(new Date().toISOString()),
      value: 0,
      categoryId: "",
    });
  }, [open, transaction]);

  async function handleSubmit() {
    const description = formData.description.trim();

    if (!description) {
      toast.error("Informe a descrição da transação.");
      return;
    }

    if (formData.value <= 0) {
      toast.error("Informe um valor maior que zero.");
      return;
    }

    if (!formData.categoryId) {
      toast.error("Selecione uma categoria.");
      return;
    }

    try {
      if (transaction) {
        await updateTransaction({
          variables: {
            id: transaction.id,
            input: {
              type: formData.type,
              description,
              date: new Date(formData.date).toISOString(),
              value: formData.value,
              categoryId: formData.categoryId,
            },
          },
        });

        toast.success("Transação atualizada com sucesso!");
      } else {
        await createTransaction({
          variables: {
            input: {
              type: formData.type,
              description,
              date: new Date(formData.date).toISOString(),
              value: formData.value,
              categoryId: formData.categoryId,
            },
          },
        });

        toast.success("Transação criada com sucesso!");
      }

      await refetch();
      setOpen(false);
    } catch (error) {
      console.error(error);
      toast.error(
        transaction
          ? "Erro ao atualizar transação."
          : "Erro ao criar transação.",
      );
    }
  }

  const isFormValid =
    formData.description.trim().length > 0 &&
    formData.value > 0 &&
    formData.categoryId.length > 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>

      <DialogContent className="font-inter">
        <DialogHeader>
          <DialogTitle>
            {transaction ? "Editar transação" : "Nova transação"}
          </DialogTitle>

          <DialogDescription>
            {transaction
              ? "Edite sua despesa ou receita"
              : "Registre sua despesa ou receita"}
          </DialogDescription>
        </DialogHeader>

        <div className="flex min-h-[62px] w-full justify-between rounded-xl border border-gray-200 p-2">
          <Button
            type="button"
            variant="typeSelectOption"
            size="select"
            className={cn(
              formData.type === "EXPENSE" &&
                "rounded-lg border border-red-base bg-gray-100",
            )}
            onClick={() => handleChange("type", "EXPENSE")}
          >
            <CircleArrowDown
              className={cn(
                "h-4 w-4 text-gray-400",
                formData.type === "EXPENSE" && "text-red-base",
              )}
            />
            <span
              className={cn(
                formData.type === "EXPENSE" && "font-medium text-gray-800",
              )}
            >
              Despesa
            </span>
          </Button>

          <Button
            type="button"
            variant="typeSelectOption"
            size="select"
            className={cn(
              formData.type === "INCOME" &&
                "rounded-lg border border-green-base bg-gray-100",
            )}
            onClick={() => handleChange("type", "INCOME")}
          >
            <CircleArrowUp
              className={cn(
                "h-4 w-4 text-gray-400",
                formData.type === "INCOME" && "text-green-base",
              )}
            />
            <span
              className={cn(
                formData.type === "INCOME" && "font-medium text-gray-800",
              )}
            >
              Receita
            </span>
          </Button>
        </div>

        <div className="flex flex-col gap-4">
          <FormField label="Descrição">
            <TextInput
              type="text"
              placeholder="Ex. Almoço no restaurante"
              value={formData.description}
              disabled={loading}
              onChange={(event) =>
                handleChange("description", event.target.value)
              }
            />
          </FormField>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <FormField label="Data">
              <DateInput
                value={formData.date}
                disabled={loading}
                onChange={(event) => handleChange("date", event.target.value)}
              />
            </FormField>

            <FormField label="Valor">
              <CurrencyInput
                placeholder="R$ 0,00"
                value={formData.value}
                disabled={loading}
                onChangeValue={(value) => handleChange("value", value)}
              />
            </FormField>
          </div>

          <FormField label="Categoria">
            <SelectInput
              value={formData.categoryId}
              disabled={loading}
              onChange={(event) =>
                handleChange("categoryId", event.target.value)
              }
              options={[
                { label: "Selecione", value: "" },
                ...availableCategories.map((category) => ({
                  label: category.title,
                  value: category.id,
                })),
              ]}
            />
          </FormField>

          <Button
            type="button"
            onClick={handleSubmit}
            disabled={loading || !isFormValid}
          >
            {loading ? "Salvando..." : "Salvar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
