import { diasEntre, formatarDia, hojeParaInput } from "@/lib/datas";

export type NivelPrevisao = "atrasada" | "hoje" | "amanha" | "no_prazo" | "sem_previsao";

export type SituacaoPrevisao = {
  nivel: NivelPrevisao;
  texto: string;
  data: string | null;
};

export function situacaoPrevisao(previsao: string | null, hoje = hojeParaInput()): SituacaoPrevisao {
  const dias = previsao ? diasEntre(hoje, previsao) : null;

  if (!previsao || dias === null) {
    return { nivel: "sem_previsao", texto: "Sem previsão de saída", data: null };
  }

  const data = formatarDia(previsao);

  if (dias < 0) {
    const atraso = -dias;
    return {
      nivel: "atrasada",
      texto: atraso === 1 ? "Saída atrasada 1 dia" : `Saída atrasada ${atraso} dias`,
      data,
    };
  }
  if (dias === 0) {
    return { nivel: "hoje", texto: "Sai hoje", data };
  }
  if (dias === 1) {
    return { nivel: "amanha", texto: "Sai amanhã", data };
  }
  return { nivel: "no_prazo", texto: `Sai em ${dias} dias`, data };
}
