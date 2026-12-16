"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { caminhoSeguro } from "@/lib/caminho-seguro";
import { traduzirErroAuth } from "@/lib/erros-auth";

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
    return { erro: traduzirErroAuth(error.code, error.message), email };
  }

  redirect(caminhoSeguro(formData.get("next")));
}

export async function sair() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
