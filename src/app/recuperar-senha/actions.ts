"use server";

import { createClienteSemSessao } from "@/lib/supabase/admin";
import { obterOrigem } from "@/lib/origem";
import { traduzirErroAuth } from "@/lib/erros-auth";

export type EstadoRecuperacao = { erro?: string; enviado?: boolean; email?: string };

export async function solicitarRecuperacao(
  _estado: EstadoRecuperacao,
  formData: FormData,
): Promise<EstadoRecuperacao> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (!email) {
    return { erro: "Informe o seu e-mail." };
  }

  const supabase = createClienteSemSessao();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await obterOrigem()}/auth/confirmar`,
  });

  if (error && (error.code === "over_email_send_rate_limit" || error.code === "over_request_rate_limit")) {
    return { erro: traduzirErroAuth(error.code), email };
  }

  return { enviado: true, email };
}
