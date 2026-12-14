"use server";

import { revalidatePath } from "next/cache";
import { exigirUsuario } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { inputParaIso } from "@/lib/datas";
import { traduzirErro } from "@/lib/erros";
import { textoDoForm } from "@/lib/texto";
import {
  ALOJAMENTO_POR_SEXO,
  ALOJAMENTOS,
  NOME_ALOJAMENTO,
  type Alojamento,
  type ResultadoAcao,
  type Sexo,
} from "@/lib/tipos";

const TOLERANCIA_FUTURO_MS = 5 * 60 * 1000;
const MAX_LEITO = 30;
const MAX_OBSERVACAO = 500;

function lerDataOpcional(valor: string, rotulo: string) {
  if (!valor) {
    return { iso: null };
  }
  const iso = inputParaIso(valor);
  if (!iso) {
    return { erro: `${rotulo} inválida.` };
  }
  if (new Date(iso).getTime() > Date.now() + TOLERANCIA_FUTURO_MS) {
    return { erro: `${rotulo} não pode ser no futuro.` };
  }
  return { iso };
}

export async function registrarEntrada(formData: FormData): Promise<ResultadoAcao> {
  const usuario = await exigirUsuario();

  const policialId = textoDoForm(formData, "policial_id");
  const alojamento = textoDoForm(formData, "alojamento") as Alojamento;
  const leito = textoDoForm(formData, "leito");
  const observacao = textoDoForm(formData, "observacao");
  const data = lerDataOpcional(textoDoForm(formData, "data_entrada"), "Data de entrada");

  if (!policialId) {
    return { ok: false, erro: "Selecione o policial." };
  }
  if (!ALOJAMENTOS.includes(alojamento)) {
    return { ok: false, erro: "Selecione o alojamento." };
  }
  if (leito.length > MAX_LEITO) {
    return { ok: false, erro: `O leito deve ter no máximo ${MAX_LEITO} caracteres.` };
  }
  if (observacao.length > MAX_OBSERVACAO) {
    return { ok: false, erro: `A observação deve ter no máximo ${MAX_OBSERVACAO} caracteres.` };
  }
  if (data.erro) {
    return { ok: false, erro: data.erro };
  }

  const supabase = await createClient();
  const { data: policial, error: erroPolicial } = await supabase
    .from("policiais")
    .select("id, sexo, ativo, nome_guerra, posto_graduacao")
    .eq("id", policialId)
    .maybeSingle();

  if (erroPolicial) {
    return { ok: false, erro: traduzirErro(erroPolicial) };
  }
  if (!policial) {
    return { ok: false, erro: "Policial não encontrado." };
  }
  if (!policial.ativo) {
    return { ok: false, erro: "Este policial está desativado." };
  }

  const alojamentoCorreto = ALOJAMENTO_POR_SEXO[policial.sexo as Sexo];
  if (alojamento !== alojamentoCorreto) {
    return {
      ok: false,
      erro: `Este policial só pode ficar no Alojamento ${NOME_ALOJAMENTO[alojamentoCorreto]}.`,
    };
  }

  const { error } = await supabase.from("estadias").insert({
    policial_id: policial.id,
    alojamento,
    leito: leito || null,
    observacao: observacao || null,
    registrado_por: usuario.id,
    ...(data.iso ? { data_entrada: data.iso } : {}),
  });

  if (error) {
    return { ok: false, erro: traduzirErro(error) };
  }

  revalidatePath("/", "layout");
  return {
    ok: true,
    mensagem: `Entrada de ${policial.posto_graduacao} ${policial.nome_guerra} registrada.`,
  };
}

export async function registrarSaida(formData: FormData): Promise<ResultadoAcao> {
  await exigirUsuario();

  const estadiaId = textoDoForm(formData, "estadia_id");
  const data = lerDataOpcional(textoDoForm(formData, "data_saida"), "Data de saída");

  if (!estadiaId) {
    return { ok: false, erro: "Estadia não informada." };
  }
  if (data.erro) {
    return { ok: false, erro: data.erro };
  }

  const supabase = await createClient();
  const { data: atualizada, error } = await supabase
    .from("estadias")
    .update({ data_saida: data.iso ?? new Date().toISOString() })
    .eq("id", estadiaId)
    .is("data_saida", null)
    .select("id, policial:policiais(nome_guerra, posto_graduacao)")
    .maybeSingle();

  if (error) {
    return { ok: false, erro: traduzirErro(error) };
  }

  revalidatePath("/", "layout");

  if (!atualizada) {
    return { ok: false, erro: "A saída deste policial já tinha sido registrada." };
  }

  const policial = atualizada.policial as unknown as {
    nome_guerra: string;
    posto_graduacao: string;
  } | null;

  return {
    ok: true,
    mensagem: policial
      ? `Saída de ${policial.posto_graduacao} ${policial.nome_guerra} registrada.`
      : "Saída registrada.",
  };
}
