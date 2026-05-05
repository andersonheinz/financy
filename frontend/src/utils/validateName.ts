export const validateName = (name: string) => {
  if (!name) return "Nome é obrigatório";
  if (name.length < 3) return "Nome deve ter no mínimo 3 caracteres";
  return "";
};
