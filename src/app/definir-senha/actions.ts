"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { traduzirErroAuth } from "@/lib/erros-auth";

export type EstadoSenha = { erro?: string };

const TAMANHO_MINIMO = 8;

export async function definirSenha(
  _estado: EstadoSenha,
  formData: FormData,
): Promise<EstadoSenha> {
  const senha = String(formData.get("senha") ?? "");
  const confirmacao = String(formData.get("confirmacao") ?? "");

  if (senha.length < TAMANHO_MINIMO) {
    return { erro: `A senha precisa ter pelo menos ${TAMANHO_MINIMO} caracteres.` };
  }
  if (senha !== confirmacao) {
    return { erro: "As senhas não conferem." };
  }

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims?.sub) {
    redirect("/login");
  }

  const { error } = await supabase.auth.updateUser({ password: senha });
  if (error) {
    return { erro: traduzirErroAuth(error.code, error.message) };
  }

  redirect("/");
}
