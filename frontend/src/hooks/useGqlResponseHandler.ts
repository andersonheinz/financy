import { useRef } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/stores/auth";

type ResponseType = "success" | "error" | "warning" | "info";

type HandleResponseProps = {
  type: ResponseType;
  message: string;
  callBack?: () => void | Promise<void>;
};

export function useGqlResponseHandler() {
  const navigate = useNavigate();
  const signOut = useAuthStore((state) => state.signOut);
  const isHandlingUnauthorized = useRef(false);

  async function handleGqlResponse({
    type,
    message,
    callBack,
  }: HandleResponseProps) {
    if (type === "error") {
      const isUnauthorized =
        message.includes("Unauthorized") ||
        message.includes("Usuário não autenticado") ||
        message.includes("jwt expired") ||
        message.includes("invalid token");

      if (isUnauthorized) {
        if (isHandlingUnauthorized.current) return;

        isHandlingUnauthorized.current = true;

        signOut();
        toast.warning("Sua sessão expirou. Faça login novamente.", {
          position: "bottom-center",
        });
        navigate("/login", { replace: true });

        isHandlingUnauthorized.current = false;
        return;
      }

      if (message.includes("Category has linked transactions")) {
        toast.error(
          "A categoria não pode ser excluída porque existem transações relacionadas a ela.",
          { position: "bottom-center" },
        );
        return;
      }

      if (!message.includes("The operation was aborted")) {
        toast.error(message, { position: "bottom-center" });
      }

      return;
    }

    if (type === "success") {
      toast.success(message, { position: "bottom-center" });
      return;
    }

    if (type === "warning") {
      toast.warning(message, { position: "bottom-center" });
      return;
    }

    toast.info(message, { position: "bottom-center" });

    if (callBack) {
      await callBack();
    }
  }

  return handleGqlResponse;
}
