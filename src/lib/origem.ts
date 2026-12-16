import "server-only";
import { headers } from "next/headers";

export async function obterOrigem() {
  const cabecalhos = await headers();
  const origem = cabecalhos.get("origin");
  if (origem) {
    return origem;
  }
  const host = cabecalhos.get("x-forwarded-host") ?? cabecalhos.get("host");
  const protocolo =
    cabecalhos.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
  return `${protocolo}://${host}`;
}
