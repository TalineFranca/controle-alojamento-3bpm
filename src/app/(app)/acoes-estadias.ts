"use server";

import { revalidatePath } from "next/cache";
import { exigirUsuario } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { dataParaInput, diaValido, inputParaIso } from "@/lib/datas";
import { traduzirErro } from "@/lib/erros";
import { textoDoForm } from "@/lib/texto";
import { alojamentoDoPolicial, type Circulo, type ResultadoAcao, type Sexo } from "@/lib/tipos";
import { lerDadosPolicial } from "@/lib/validacao-policial";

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

function lerPrevisao(valor: string, entradaIso: string | null) {
  if (!valor) {
    return { erro: "Informe a previsão de saída." };
  }
  if (!diaValido(valor)) {
    return { erro: "Previsão de saída inválida." };
  }
  const diaEntrada = dataParaInput(entradaIso ?? new Date().toISOString());
  if (valor < diaEntrada) {
    return { erro: "A previsão de saída não pode ser anterior à entrada." };
  }
  return { dia: valor };
}

export async function registrarEntrada(formData: FormData): Promise<ResultadoAcao> {
  const usuario = await exigirUsuario();

  const novoPolicial = textoDoForm(formData, "modo") === "novo";
  const leito = textoDoForm(formData, "leito");
  const observacao = textoDoForm(formData, "observacao");
  const data = lerDataOpcional(textoDoForm(formData, "data_entrada"), "Data de entrada");

  if (leito.length > MAX_LEITO) {
    return { ok: false, erro: `O leito deve ter no máximo ${MAX_LEITO} caracteres.` };
  }
  if (observacao.length > MAX_OBSERVACAO) {
    return { ok: false, erro: `A observação deve ter no máximo ${MAX_OBSERVACAO} caracteres.` };
  }
  if (data.erro) {
    return { ok: false, erro: data.erro };
  }

  const previsao = lerPrevisao(textoDoForm(formData, "previsao_saida"), data.iso ?? null);
  if (previsao.erro !== undefined) {
    return { ok: false, erro: previsao.erro };
  }

  const supabase = await createClient();

  if (novoPolicial) {
    const lidos = lerDadosPolicial(formData);
    if (lidos.erro !== undefined) {
      return { ok: false, erro: lidos.erro };
    }

    const { error } = await supabase.rpc("registrar_entrada_com_novo_policial", {
      p_identificacao: lidos.dados.identificacao,
      p_sexo: lidos.dados.sexo,
      p_circulo: lidos.dados.circulo,
      p_telefone: lidos.dados.telefone,
      p_leito: leito || null,
      p_data_entrada: data.iso,
      p_previsao_saida: previsao.dia,
      p_observacao: observacao || null,
    });

    if (error) {
      return { ok: false, erro: traduzirErro(error) };
    }

    revalidatePath("/", "layout");
    return {
      ok: true,
      mensagem: `${lidos.dados.identificacao} cadastrado(a) e entrada registrada.`,
    };
  }

  const policialId = textoDoForm(formData, "policial_id");
  if (!policialId) {
    return { ok: false, erro: "Selecione o policial." };
  }

  const { data: policial, error: erroPolicial } = await supabase
    .from("policiais")
    .select("id, sexo, circulo, ativo, identificacao")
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

  const alojamento = alojamentoDoPolicial(policial.sexo as Sexo, policial.circulo as Circulo | null);
  if (!alojamento) {
    return {
      ok: false,
      erro: "Atualize o cadastro deste policial em Policiais informando se é praça ou oficial.",
    };
  }

  const { error } = await supabase.from("estadias").insert({
    policial_id: policial.id,
    alojamento,
    leito: leito || null,
    observacao: observacao || null,
    previsao_saida: previsao.dia,
    registrado_por: usuario.id,
    ...(data.iso ? { data_entrada: data.iso } : {}),
  });

  if (error) {
    return { ok: false, erro: traduzirErro(error) };
  }

  revalidatePath("/", "layout");
  return {
    ok: true,
    mensagem: `Entrada de ${policial.identificacao} registrada.`,
  };
}

export async function alterarPrevisao(formData: FormData): Promise<ResultadoAcao> {
  await exigirUsuario();

  const estadiaId = textoDoForm(formData, "estadia_id");
  const valor = textoDoForm(formData, "previsao_saida");

  if (!estadiaId) {
    return { ok: false, erro: "Estadia não informada." };
  }
  if (!valor) {
    return { ok: false, erro: "Informe a previsão de saída." };
  }
  if (!diaValido(valor)) {
    return { ok: false, erro: "Previsão de saída inválida." };
  }

  const supabase = await createClient();
  const { data: atualizada, error } = await supabase
    .from("estadias")
    .update({ previsao_saida: valor })
    .eq("id", estadiaId)
    .is("data_saida", null)
    .select("id, policial:policiais(identificacao)")
    .maybeSingle();

  if (error) {
    return { ok: false, erro: traduzirErro(error) };
  }

  revalidatePath("/", "layout");

  if (!atualizada) {
    return { ok: false, erro: "A saída deste policial já foi registrada." };
  }

  const policial = atualizada.policial as unknown as { identificacao: string } | null;

  return {
    ok: true,
    mensagem: policial
      ? `Previsão de saída de ${policial.identificacao} atualizada.`
      : "Previsão de saída atualizada.",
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
    .select("id, policial:policiais(identificacao)")
    .maybeSingle();

  if (error) {
    return { ok: false, erro: traduzirErro(error) };
  }

  revalidatePath("/", "layout");

  if (!atualizada) {
    return { ok: false, erro: "A saída deste policial já tinha sido registrada." };
  }

  const policial = atualizada.policial as unknown as { identificacao: string } | null;

  return {
    ok: true,
    mensagem: policial
      ? `Saída de ${policial.identificacao} registrada.`
      : "Saída registrada.",
  };
}
