import "server-only";
import { createClient } from "@/lib/supabase/server";
import { compararNomes } from "@/lib/texto";
import { fimDoDiaIso, inicioDoDiaIso } from "@/lib/datas";
import type { Alojamento, Estadia, Policial, Usuario } from "@/lib/tipos";

export type PolicialResumo = Pick<
  Policial,
  "id" | "nome_completo" | "nome_guerra" | "posto_graduacao" | "matricula" | "sexo"
>;

export type EstadiaAberta = Pick<
  Estadia,
  "id" | "alojamento" | "leito" | "data_entrada" | "observacao"
> & {
  policial: PolicialResumo;
};

const CAMPOS_POLICIAL_RESUMO = "id, nome_completo, nome_guerra, posto_graduacao, matricula, sexo";

export async function buscarEstadiasAbertas(): Promise<EstadiaAberta[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("estadias")
    .select(
      `id, alojamento, leito, data_entrada, observacao, policial:policiais!inner(${CAMPOS_POLICIAL_RESUMO})`,
    )
    .is("data_saida", null);

  if (error) {
    throw new Error(`Falha ao carregar quem está no alojamento: ${error.message}`);
  }

  return ((data ?? []) as unknown as EstadiaAberta[]).sort((a, b) =>
    compararNomes(a.policial.nome_guerra, b.policial.nome_guerra),
  );
}

export async function buscarPoliciaisAtivos(): Promise<PolicialResumo[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("policiais")
    .select(CAMPOS_POLICIAL_RESUMO)
    .eq("ativo", true);

  if (error) {
    throw new Error(`Falha ao carregar os policiais: ${error.message}`);
  }

  return ((data ?? []) as PolicialResumo[]).sort((a, b) =>
    compararNomes(a.nome_guerra, b.nome_guerra),
  );
}

export async function buscarPoliciais(): Promise<Policial[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("policiais")
    .select(
      "id, nome_completo, nome_guerra, posto_graduacao, matricula, sexo, telefone, ativo, created_at",
    );

  if (error) {
    throw new Error(`Falha ao carregar os policiais: ${error.message}`);
  }

  return ((data ?? []) as Policial[]).sort((a, b) =>
    compararNomes(a.nome_guerra, b.nome_guerra),
  );
}

export async function buscarUsuarios(): Promise<Map<string, Usuario>> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("usuarios").select("id, email, nome");

  if (error) {
    throw new Error(`Falha ao carregar os usuários: ${error.message}`);
  }

  return new Map(((data ?? []) as Usuario[]).map((usuario) => [usuario.id, usuario]));
}

export type FiltrosHistorico = {
  alojamento: Alojamento | null;
  policialId: string | null;
  de: string | null;
  ate: string | null;
  pagina: number;
};

export type EstadiaHistorico = Estadia & {
  policial: PolicialResumo & { ativo: boolean };
};

export const ITENS_POR_PAGINA = 30;

export async function buscarHistorico(filtros: FiltrosHistorico) {
  const supabase = await createClient();
  let consulta = supabase
    .from("estadias")
    .select(
      `id, policial_id, alojamento, leito, data_entrada, data_saida, observacao, registrado_por, saida_registrada_por, created_at, policial:policiais!inner(${CAMPOS_POLICIAL_RESUMO}, ativo)`,
      { count: "exact" },
    );

  if (filtros.alojamento) {
    consulta = consulta.eq("alojamento", filtros.alojamento);
  }
  if (filtros.policialId) {
    consulta = consulta.eq("policial_id", filtros.policialId);
  }

  const inicio = filtros.de ? inicioDoDiaIso(filtros.de) : null;
  const fim = filtros.ate ? fimDoDiaIso(filtros.ate) : null;

  if (inicio && fim) {
    consulta = consulta.or(
      `and(data_entrada.gte."${inicio}",data_entrada.lt."${fim}"),and(data_saida.gte."${inicio}",data_saida.lt."${fim}")`,
    );
  } else if (inicio) {
    consulta = consulta.or(`data_entrada.gte."${inicio}",data_saida.gte."${inicio}"`);
  } else if (fim) {
    consulta = consulta.lt("data_entrada", fim);
  }

  const deslocamento = (filtros.pagina - 1) * ITENS_POR_PAGINA;
  const { data, error, count } = await consulta
    .order("data_entrada", { ascending: false })
    .order("id", { ascending: false })
    .range(deslocamento, deslocamento + ITENS_POR_PAGINA - 1);

  if (error) {
    throw new Error(`Falha ao carregar o histórico: ${error.message}`);
  }

  return {
    estadias: (data ?? []) as unknown as EstadiaHistorico[],
    total: count ?? 0,
  };
}
