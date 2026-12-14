import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/cabecalho-pagina";
import { buscarEstadiasAbertas, buscarPoliciais } from "@/lib/consultas";
import { ListaPoliciais, type SituacaoAtual } from "./lista-policiais";

export const metadata: Metadata = {
  title: "Policiais | Controle de Alojamento - 3º BPM",
};

export default async function PoliciaisPage() {
  const [policiais, estadias] = await Promise.all([buscarPoliciais(), buscarEstadiasAbertas()]);

  const situacoes = new Map<string, SituacaoAtual>(
    estadias.map((estadia) => [
      estadia.policial.id,
      {
        alojamento: estadia.alojamento,
        leito: estadia.leito,
        data_entrada: estadia.data_entrada,
      },
    ]),
  );

  const presentes = situacoes.size;

  return (
    <>
      <CabecalhoPagina
        titulo="Policiais"
        descricao={`${policiais.filter((p) => p.ativo).length} ativos · ${presentes} no alojamento agora`}
      />
      <ListaPoliciais
        policiais={policiais.map((policial) => ({
          ...policial,
          situacao: situacoes.get(policial.id) ?? null,
        }))}
      />
    </>
  );
}
