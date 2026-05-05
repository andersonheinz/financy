export const validatePassword = (password: string) => {
  if (!password) return "Senha é obrigatória";
  if (password.length < 8) return "A senha deve ter no mínimo 8 caracteres";
  return "";
};
