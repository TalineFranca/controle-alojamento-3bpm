"use server";

import { revalidatePath } from "next/cache";
import { exigirUsuario } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { traduzirErro } from "@/lib/erros";
import { textoDoForm } from "@/lib/texto";
import type { ResultadoAcao } from "@/lib/tipos";
import { lerDadosPolicial } from "@/lib/validacao-policial";

export async function salvarPolicial(formData: FormData): Promise<ResultadoAcao> {
  await exigirUsuario();

  const id = textoDoForm(formData, "id");
  const lidos = lerDadosPolicial(formData);
  if (lidos.erro !== undefined) {
    return { ok: false, erro: lidos.erro };
  }

  const registro = lidos.dados;
  const identificacao = registro.identificacao;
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
    mensagem: id ? `Dados de ${identificacao} atualizados.` : `${identificacao} cadastrado(a).`,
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
    .select("identificacao")
    .maybeSingle();

  if (error) {
    return { ok: false, erro: traduzirErro(error) };
  }
  if (!data) {
    return { ok: false, erro: "Policial não encontrado." };
  }

  revalidatePath("/", "layout");
  const nome = data.identificacao;
  return {
    ok: true,
    mensagem: ativo ? `${nome} reativado(a).` : `${nome} desativado(a).`,
  };
}
