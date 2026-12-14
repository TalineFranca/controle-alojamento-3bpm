"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { caminhoSeguro } from "@/lib/caminho-seguro";

export type EstadoLogin = {
  erro?: string;
  email?: string;
};

export async function entrar(
  _estado: EstadoLogin,
  formData: FormData,
): Promise<EstadoLogin> {
  const email = String(formData.get("email") ?? "").trim();
  const senha = String(formData.get("senha") ?? "");

  if (!email || !senha) {
    return { erro: "Informe o e-mail e a senha.", email };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email,
    password: senha,
  });

  if (error) {
    return { erro: mensagemDeErro(error.code), email };
  }

  redirect(caminhoSeguro(formData.get("next")));
}

export async function sair() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

function mensagemDeErro(codigo: string | undefined) {
  switch (codigo) {
    case "invalid_credentials":
      return "E-mail ou senha incorretos.";
    case "email_not_confirmed":
      return "Este e-mail ainda não foi confirmado. Peça ao administrador para confirmá-lo no Supabase.";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "Muitas tentativas. Aguarde alguns minutos e tente novamente.";
    default:
      return "Não foi possível entrar. Tente novamente.";
  }
}
