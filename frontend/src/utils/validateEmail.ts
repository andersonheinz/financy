export const validateEmail = (email: string) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) return "E-mail é obrigatório";
  if (!emailRegex.test(email)) return "E-mail inválido";
  return "";
};
