"use server";

import { revalidatePath } from "next/cache";
import { exigirUsuario } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { traduzirErro } from "@/lib/erros";
import { textoDoForm } from "@/lib/texto";
import type { ResultadoAcao, Sexo } from "@/lib/tipos";

const LIMITES = {
  nome_completo: 120,
  nome_guerra: 40,
  posto_graduacao: 30,
  matricula: 20,
  telefone: 20,
} as const;

const ROTULOS: Record<keyof typeof LIMITES, string> = {
  nome_completo: "Nome completo",
  nome_guerra: "Nome de guerra",
  posto_graduacao: "Posto/graduação",
  matricula: "Matrícula",
  telefone: "Telefone",
};

export async function salvarPolicial(formData: FormData): Promise<ResultadoAcao> {
  await exigirUsuario();

  const id = textoDoForm(formData, "id");
  const dados = {
    nome_completo: textoDoForm(formData, "nome_completo").replace(/\s+/g, " "),
    nome_guerra: textoDoForm(formData, "nome_guerra").replace(/\s+/g, " "),
    posto_graduacao: textoDoForm(formData, "posto_graduacao"),
    matricula: textoDoForm(formData, "matricula").toUpperCase(),
    telefone: textoDoForm(formData, "telefone"),
    sexo: textoDoForm(formData, "sexo") as Sexo,
  };

  for (const campo of ["nome_completo", "nome_guerra", "posto_graduacao", "matricula"] as const) {
    if (!dados[campo]) {
      return { ok: false, erro: `Preencha o campo ${ROTULOS[campo]}.` };
    }
  }

  for (const campo of Object.keys(LIMITES) as (keyof typeof LIMITES)[]) {
    if (dados[campo].length > LIMITES[campo]) {
      return {
        ok: false,
        erro: `${ROTULOS[campo]} deve ter no máximo ${LIMITES[campo]} caracteres.`,
      };
    }
  }

  if (dados.sexo !== "F" && dados.sexo !== "M") {
    return { ok: false, erro: "Selecione o sexo." };
  }

  const registro = { ...dados, telefone: dados.telefone || null };
  const supabase = await createClient();

  const { error } = id
    ? await supabase.from("policiais").update(registro).eq("id", id)
    : await supabase.from("policiais").insert(registro);

  if (error) {
    return { ok: false, erro: traduzirErro(error) };
  }

  revalidatePath("/", "layout");
  return {
    ok: true,
    mensagem: id
      ? `Dados de ${dados.posto_graduacao} ${dados.nome_guerra} atualizados.`
      : `${dados.posto_graduacao} ${dados.nome_guerra} cadastrado(a).`,
  };
}

export async function alterarSituacaoPolicial(
  id: string,
  ativo: boolean,
): Promise<ResultadoAcao> {
  await exigirUsuario();

  if (!id) {
    return { ok: false, erro: "Policial não informado." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("policiais")
    .update({ ativo })
    .eq("id", id)
    .select("nome_guerra, posto_graduacao")
    .maybeSingle();

  if (error) {
    return { ok: false, erro: traduzirErro(error) };
  }
  if (!data) {
    return { ok: false, erro: "Policial não encontrado." };
  }

  revalidatePath("/", "layout");
  const nome = `${data.posto_graduacao} ${data.nome_guerra}`;
  return {
    ok: true,
    mensagem: ativo ? `${nome} reativado(a).` : `${nome} desativado(a).`,
  };
}
