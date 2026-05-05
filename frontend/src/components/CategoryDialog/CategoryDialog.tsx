import { useEffect, useState } from "react";
import { useMutation } from "@apollo/client/react";
import { toast } from "sonner";

import { FormField, TextInput } from "@/components/FormField";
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
  CREATE_CATEGORY_MUTATION,
  UPDATE_CATEGORY_MUTATION,
} from "@/graphql/mutations";
import type {
  Category,
  CreateCategoryMutationData,
  CreateCategoryMutationVariables,
  UpdateCategoryMutationData,
  UpdateCategoryMutationVariables,
} from "@/types/graphql";
import { cn } from "@/lib/utils";
import { availableIcons } from "@/utils/icons";
import { CategoryIconContainer } from "@/components/CategoryIconContainer";

type CategoryDialogProps = {
  category?: Category;
  children: React.ReactNode;
  refetch: () => void | Promise<unknown>;
};

const availableColors = [
  "green",
  "blue",
  "purple",
  "pink",
  "red",
  "orange",
  "yellow",
];

const colorClasses: Record<string, string> = {
  green: "bg-green-base",
  blue: "bg-blue-base",
  purple: "bg-purple-base",
  pink: "bg-pink-base",
  red: "bg-red-base",
  orange: "bg-orange-base",
  yellow: "bg-yellow-base",
};

export function CategoryDialog({
  category,
  children,
  refetch,
}: CategoryDialogProps) {
  const [open, setOpen] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    iconName: "",
    color: "green",
  });

  const [createCategory, { loading: createLoading }] = useMutation<
    CreateCategoryMutationData,
    CreateCategoryMutationVariables
  >(CREATE_CATEGORY_MUTATION);

  const [updateCategory, { loading: updateLoading }] = useMutation<
    UpdateCategoryMutationData,
    UpdateCategoryMutationVariables
  >(UPDATE_CATEGORY_MUTATION);

  const loading = createLoading || updateLoading;

  function handleChange(field: keyof typeof formData, value: string) {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  useEffect(() => {
    if (!open) return;

    if (category) {
      setFormData({
        title: category.title,
        description: category.description ?? "",
        iconName: category.iconName,
        color: category.color,
      });
      return;
    }

    setFormData({
      title: "",
      description: "",
      iconName: "",
      color: "green",
    });
  }, [open, category]);

  async function handleSubmit() {
    const title = formData.title.trim();
    const description = formData.description.trim();

    if (!title) {
      toast.error("Informe o título da categoria.");
      return;
    }

    if (!formData.iconName) {
      toast.error("Escolha um ícone para a categoria.");
      return;
    }

    if (!formData.color) {
      toast.error("Escolha uma cor para a categoria.");
      return;
    }

    try {
      if (category) {
        await updateCategory({
          variables: {
            id: category.id,
            input: {
              title,
              description: description || null,
              iconName: formData.iconName,
              color: formData.color,
            },
          },
        });

        toast.success("Categoria atualizada com sucesso!");
      } else {
        await createCategory({
          variables: {
            input: {
              title,
              description: description || null,
              iconName: formData.iconName,
              color: formData.color,
            },
          },
        });

        toast.success("Categoria criada com sucesso!");
      }

      await refetch();
      setOpen(false);
    } catch (error) {
      console.error(error);
      toast.error(
        category ? "Erro ao atualizar categoria." : "Erro ao criar categoria.",
      );
    }
  }

  const isFormValid =
    formData.title.trim().length > 0 &&
    formData.iconName.trim().length > 0 &&
    formData.color.trim().length > 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>

      <DialogContent className="font-inter">
        <DialogHeader>
          <DialogTitle>
            {category ? "Editar categoria" : "Nova categoria"}
          </DialogTitle>

          <DialogDescription>
            {category
              ? "Edite os detalhes da sua categoria"
              : "Organize suas transações com categorias"}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <FormField label="Título">
            <TextInput
              type="text"
              placeholder="Ex. Alimentação"
              value={formData.title}
              disabled={loading}
              onChange={(event) => handleChange("title", event.target.value)}
            />
          </FormField>

          <FormField label="Descrição" description="Opcional">
            <TextInput
              type="text"
              placeholder="Descrição da categoria"
              value={formData.description}
              disabled={loading}
              onChange={(event) =>
                handleChange("description", event.target.value)
              }
            />
          </FormField>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-gray-700">Ícone</span>

            <div className="grid grid-cols-8 gap-2">
              {availableIcons.map(
                (availableIcon) =>
                  availableIcon.name !== "undefined" && (
                    <CategoryIconContainer
                      key={availableIcon.name}
                      name={availableIcon.name}
                      value={formData.iconName}
                      type="button"
                      icon={availableIcon.icon}
                      isAnActionButton
                      onChooseIcon={(value) => handleChange("iconName", value)}
                    />
                  ),
              )}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium text-gray-700">Cor</span>

            <div className="grid grid-cols-7 gap-2">
              {availableColors.map((availableColor) => (
                <button
                  key={availableColor}
                  type="button"
                  disabled={loading}
                  onClick={() => handleChange("color", availableColor)}
                  className={cn(
                    "flex h-[30px] w-[50px] cursor-pointer items-center justify-center rounded-lg border border-gray-300 bg-transparent p-1 transition disabled:cursor-not-allowed disabled:opacity-50",
                    formData.color === availableColor &&
                      "border-brand-base bg-gray-100",
                  )}
                >
                  <span
                    className={cn(
                      "block h-full w-full rounded-sm",
                      colorClasses[availableColor],
                    )}
                  />
                </button>
              ))}
            </div>
          </div>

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
