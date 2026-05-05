import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { useNavigate } from "react-router-dom";
import { LogOut, Mail, Save, User } from "lucide-react";
import { toast } from "sonner";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { FormField, TextInput } from "@/components/FormField";
import { UPDATE_USER_MUTATION } from "@/graphql/mutations";
import { useAuthStore } from "@/stores/auth";
import type {
  UpdateUserMutationData,
  UpdateUserMutationVariables,
} from "@/types/graphql";
import { formatFullUserNameToAvatar } from "@/utils/textsFormatter";

export function Profile() {
  const navigate = useNavigate();

  const user = useAuthStore((state) => state.user);
  const signOut = useAuthStore((state) => state.signOut);
  const updateStoredUser = useAuthStore((state) => state.updateStoredUser);

  const [name, setName] = useState(user?.name ?? "");

  const [updateUser, { loading }] = useMutation<
    UpdateUserMutationData,
    UpdateUserMutationVariables
  >(UPDATE_USER_MUTATION);

  async function handleSave() {
    const trimmedName = name.trim();

    if (!trimmedName) {
      toast.error("Informe o nome.");
      return;
    }

    if (trimmedName.length < 3) {
      toast.error("O nome deve ter no mínimo 3 caracteres.");
      return;
    }

    try {
      const response = await updateUser({
        variables: {
          input: {
            name: trimmedName,
          },
        },
      });

      if (!response.data) {
        throw new Error("Erro ao atualizar usuário.");
      }

      updateStoredUser(response.data.updateUser);
      toast.success("Usuário atualizado com sucesso!");
    } catch (error) {
      console.error(error);
      toast.error("Erro ao atualizar usuário.");
    }
  }

  function handleLogout() {
    signOut();
    navigate("/login", { replace: true });
  }

  return (
    <div className="flex justify-center">
      <div className="flex w-full max-w-[448px] flex-col gap-8 rounded-xl border border-gray-200 bg-white px-8 py-8">
        <div className="flex flex-col items-center gap-6">
          <Avatar className="h-16 w-16">
            <AvatarFallback className="bg-gray-300 text-2xl font-medium text-gray-800">
              {formatFullUserNameToAvatar(name || user?.name)}
            </AvatarFallback>
          </Avatar>

          <div className="flex flex-col items-center gap-1 text-center">
            <strong className="text-xl font-semibold text-gray-800">
              {name || user?.name}
            </strong>
            <span className="text-base text-gray-500">{user?.email}</span>
          </div>
        </div>

        <div className="border-t border-gray-200" />

        <div className="flex flex-col gap-4">
          <FormField label="Nome" icon={User}>
            <TextInput
              hasIcon
              value={name}
              disabled={loading}
              placeholder="Seu nome"
              onChange={(event) => setName(event.target.value)}
            />
          </FormField>

          <FormField
            label="E-mail"
            icon={Mail}
            description="O e-mail não pode ser alterado"
          >
            <TextInput
              hasIcon
              type="email"
              value={user?.email ?? ""}
              disabled
              placeholder="mail@example.com"
              onChange={() => {}}
            />
          </FormField>
        </div>

        <div className="flex flex-col gap-4">
          <Button onClick={handleSave} disabled={loading || !name.trim()}>
            <Save />
            {loading ? "Salvando..." : "Salvar alterações"}
          </Button>

          <Button variant="labelButtonSecondary" onClick={handleLogout}>
            <LogOut className="text-danger" />
            Sair da conta
          </Button>
        </div>
      </div>
    </div>
  );
}
