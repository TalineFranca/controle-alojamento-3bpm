import "server-only";
import { createClient } from "@/lib/supabase/server";
import { compararNomes } from "@/lib/texto";
import type { Estadia, Policial } from "@/lib/tipos";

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
