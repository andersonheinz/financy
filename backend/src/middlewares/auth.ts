import { verifyToken } from "../lib/jwt";

export function getUserIdFromAuthHeader(authHeader?: string): string | null {
  console.log("authHeader recebido:", authHeader);

  if (!authHeader) return null;
  if (!authHeader.startsWith("Bearer ")) return null;

  const token = authHeader.slice(7);

  try {
    const payload = verifyToken(token);
    console.log("payload decodificado:", payload);
    return payload.sub;
  } catch (error) {
    console.error("erro ao verificar token:", error);
    return null;
  }
}
