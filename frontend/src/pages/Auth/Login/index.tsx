import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { Eye, EyeClosed, Lock, Mail, UserRound, LogIn } from "lucide-react";
import { LOGIN_MUTATION, REGISTER_MUTATION } from "@/graphql/mutations";
// import type { AuthPayload } from "@/types/auth";

import type {
  LoginMutationData,
  LoginMutationVariables,
  RegisterMutationData,
  RegisterMutationVariables,
} from "@/types/graphql";

import { useNavigate } from "react-router-dom";
import { useAuthStore } from "@/stores/auth";

export function Login() {
  const navigate = useNavigate();
  const signIn = useAuthStore((state) => state.signIn);

  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [errorMessage, setErrorMessage] = useState("");

  const [login, { loading: loginLoading }] = useMutation<
    LoginMutationData,
    LoginMutationVariables
  >(LOGIN_MUTATION);

  const [registerMutation, { loading: registerLoading }] = useMutation<
    RegisterMutationData,
    RegisterMutationVariables
  >(REGISTER_MUTATION);

  const loading = loginLoading || registerLoading;

  function handleChange(field: keyof typeof formData, value: string) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage("");

    if (!formData.email.trim() || !formData.password.trim()) {
      setErrorMessage("Preencha email e senha");
      return;
    }

    if (isRegisterMode && !formData.name.trim()) {
      setErrorMessage("Preencha seu nome");
      return;
    }

    try {
      if (isRegisterMode) {
        const response = await registerMutation({
          variables: {
            input: {
              name: formData.name,
              email: formData.email,
              password: formData.password,
            },
          },
        });

        if (!response.data) throw new Error();
        const payload = response.data.register;
        signIn(payload.token, payload.user);
        navigate("/");
        return;
      }

      const response = await login({
        variables: {
          input: {
            email: formData.email,
            password: formData.password,
          },
        },
      });

      if (!response.data) throw new Error();
      const payload = response.data.login;
      signIn(payload.token, payload.user);
      navigate("/");
    } catch (error) {
      console.error(error);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Erro ao autenticar. Verifique os dados.",
      );
    }
  }

  const submitDisabled = loading;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
      <div className="flex w-full max-w-md flex-col items-center gap-6">
        {/* LOGO */}
        <div className="flex items-center gap-3">
          <img src="/logo.svg" />
        </div>

        {/* CARD */}
        <form
          onSubmit={handleSubmit}
          className="w-full rounded-lg border border-gray-200 bg-white p-8 shadow-sm"
        >
          {/* HEADER */}
          <div className="mb-6 text-center">
            <h1 className="text-xl font-semibold text-gray-800">
              {isRegisterMode ? "Criar conta" : "Fazer login"}
            </h1>
            <p className="text-sm text-gray-500">
              {isRegisterMode
                ? "Comece a organizar suas finanças ainda hoje"
                : "Entre na sua conta para continuar"}
            </p>
          </div>

          <div className="space-y-4">
            {/* NOME */}
            {isRegisterMode && (
              <div className="relative">
                <UserRound className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={formData.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="Nome completo"
                  className="h-12 w-full rounded-lg border border-gray-300 pl-10 pr-4 outline-none focus:border-brand-base"
                />
              </div>
            )}

            {/* EMAIL */}
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={formData.email}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="E-mail"
                type="email"
                className="h-12 w-full rounded-lg border border-gray-300 pl-10 pr-4 outline-none focus:border-brand-base"
              />
            </div>

            {/* PASSWORD */}
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                value={formData.password}
                onChange={(e) => handleChange("password", e.target.value)}
                type={showPassword ? "text" : "password"}
                placeholder="Senha"
                className="h-12 w-full rounded-lg border border-gray-300 pl-10 pr-10 outline-none focus:border-brand-base"
              />

              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
              >
                {showPassword ? <Eye size={18} /> : <EyeClosed size={18} />}
              </button>
            </div>

            {/* ERROR */}
            {errorMessage && (
              <p className="text-sm text-danger">{errorMessage}</p>
            )}
          </div>

          {/* BUTTON */}
          <button
            type="submit"
            disabled={submitDisabled}
            className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-brand-base font-semibold text-white transition hover:bg-brand-dark disabled:opacity-50"
          >
            {loading
              ? "Carregando..."
              : isRegisterMode
                ? "Cadastrar"
                : "Entrar"}
          </button>

          {/* DIVIDER */}
          <div className="mt-6 flex w-full items-center gap-3">
            <div className="flex-1 border-t border-gray-300" />
            <span className="text-sm leading-5 text-gray-500">ou</span>
            <div className="flex-1 border-t border-gray-300" />
          </div>

          {/* SWITCH */}
          <div className="mt-6 flex flex-col items-center gap-4 text-center text-sm">
            <span className="text-gray-700">
              {isRegisterMode
                ? "Já tem uma conta?"
                : "Ainda não tem uma conta?"}
            </span>

            <button
              type="button"
              onClick={() => {
                setIsRegisterMode((p) => !p);
                setErrorMessage("");
              }}
              className="flex h-12 w-full items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white font-semibold text-gray-800 transition hover:bg-gray-100"
            >
              {isRegisterMode ? (
                <>
                  <LogIn size={18} />
                  Fazer login
                </>
              ) : (
                <>
                  <UserRound size={18} />
                  Criar conta
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
