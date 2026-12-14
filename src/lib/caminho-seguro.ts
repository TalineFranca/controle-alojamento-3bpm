export function caminhoSeguro(valor: unknown): string {
  if (
    typeof valor !== "string" ||
    !valor.startsWith("/") ||
    valor.startsWith("//") ||
    valor.startsWith("/\\") ||
    valor.startsWith("/login")
  ) {
    return "/";
  }
  return valor;
}
