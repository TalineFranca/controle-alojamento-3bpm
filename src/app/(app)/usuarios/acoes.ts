"use server";

import { revalidatePath } from "next/cache";
import { exigirUsuario } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { obterOrigem } from "@/lib/origem";
import { traduzirErroAuth } from "@/lib/erros-auth";
import { textoDoForm } from "@/lib/texto";
import type { ResultadoAcao } from "@/lib/tipos";

const MAX_NOME = 80;
const PADRAO_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BLOQUEIO_PERMANENTE = "876000h";

function validarNome(nome: string) {
  if (!nome) {
    return "Informe o nome.";
  }
  if (nome.length > MAX_NOME) {
    return `O nome deve ter no máximo ${MAX_NOME} caracteres.`;
  }
  return null;
}

async function linkDeConvite() {
  return `${await obterOrigem()}/auth/confirmar`;
}

export async function convidarUsuario(formData: FormData): Promise<ResultadoAcao> {
  await exigirUsuario();

  const nome = textoDoForm(formData, "nome").replace(/\s+/g, " ");
  const email = textoDoForm(formData, "email").toLowerCase();

  const erroNome = validarNome(nome);
  if (erroNome) {
    return { ok: false, erro: erroNome };
  }
  if (!PADRAO_EMAIL.test(email)) {
    return { ok: false, erro: "Informe um e-mail válido." };
  }

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
    data: { nome },
    redirectTo: await linkDeConvite(),
  });

  if (error) {
    return { ok: false, erro: traduzirErroAuth(error.code, error.message) };
  }

  if (data.user) {
    await admin.from("usuarios").update({ nome }).eq("id", data.user.id);
  }

  revalidatePath("/usuarios");
  return { ok: true, mensagem: `Convite enviado para ${email}.` };
}

export async function reenviarConvite(id: string): Promise<ResultadoAcao> {
  await exigirUsuario();

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.getUserById(id);
  if (error || !data.user?.email) {
    return { ok: false, erro: "Usuário não encontrado." };
  }
  if (data.user.last_sign_in_at) {
    return { ok: false, erro: "Este usuário já acessou o sistema. Não é preciso reenviar o convite." };
  }

  const { error: erroConvite } = await admin.auth.admin.inviteUserByEmail(data.user.email, {
    redirectTo: await linkDeConvite(),
  });
  if (erroConvite) {
    return { ok: false, erro: traduzirErroAuth(erroConvite.code, erroConvite.message) };
  }

  revalidatePath("/usuarios");
  return { ok: true, mensagem: `Convite reenviado para ${data.user.email}.` };
}

export async function cancelarConvite(id: string): Promise<ResultadoAcao> {
  const atual = await exigirUsuario();
  if (id === atual.id) {
    return { ok: false, erro: "Você não pode remover o seu próprio usuário." };
  }

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.getUserById(id);
  if (error || !data.user) {
    return { ok: false, erro: "Usuário não encontrado." };
  }
  if (data.user.last_sign_in_at) {
    return { ok: false, erro: "Este usuário já acessou o sistema. Use “Bloquear acesso”." };
  }

  const { error: erroRemocao } = await admin.auth.admin.deleteUser(id);
  if (erroRemocao) {
    return {
      ok: false,
      erro: "Não foi possível cancelar o convite. Se o usuário já registrou movimentos, use “Bloquear acesso”.",
    };
  }

  revalidatePath("/usuarios");
  return { ok: true, mensagem: "Convite cancelado." };
}

export async function alterarBloqueio(id: string, bloquear: boolean): Promise<ResultadoAcao> {
  const atual = await exigirUsuario();
  if (id === atual.id) {
    return { ok: false, erro: "Você não pode bloquear o seu próprio acesso." };
  }

  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.updateUserById(id, {
    ban_duration: bloquear ? BLOQUEIO_PERMANENTE : "none",
  });
  if (error) {
    return { ok: false, erro: traduzirErroAuth(error.code, error.message) };
  }

  revalidatePath("/usuarios");
  const email = data.user?.email ?? "Usuário";
  return {
    ok: true,
    mensagem: bloquear ? `Acesso de ${email} bloqueado.` : `Acesso de ${email} liberado.`,
  };
}

export async function renomearUsuario(formData: FormData): Promise<ResultadoAcao> {
  await exigirUsuario();

  const id = textoDoForm(formData, "id");
  const nome = textoDoForm(formData, "nome").replace(/\s+/g, " ");
  const erroNome = validarNome(nome);
  if (erroNome) {
    return { ok: false, erro: erroNome };
  }

  const admin = createAdminClient();
  const { data, error } = await admin
    .from("usuarios")
    .update({ nome })
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error || !data) {
    return { ok: false, erro: "Não foi possível salvar o nome." };
  }

  revalidatePath("/", "layout");
  return { ok: true, mensagem: "Nome atualizado." };
}
