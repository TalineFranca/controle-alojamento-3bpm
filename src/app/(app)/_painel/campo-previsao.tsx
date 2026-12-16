"use client";

import { Campo } from "@/components/campo";
import { CORES_PREVISAO } from "@/components/cores";
import { classeInput } from "@/components/estilos";
import { diaValido, somarDias } from "@/lib/datas";
import { situacaoPrevisao } from "@/lib/previsao";

const ATALHOS = [
  { dias: 1, rotulo: "1 dia" },
  { dias: 2, rotulo: "2 dias" },
  { dias: 3, rotulo: "3 dias" },
  { dias: 7, rotulo: "1 semana" },
];

type CampoPrevisaoProps = {
  valor: string;
  aoMudar: (valor: string) => void;
  diaBase: string;
  minimo?: string;
};

export function CampoPrevisao({ valor, aoMudar, diaBase, minimo }: CampoPrevisaoProps) {
  const base = diaValido(diaBase) ? diaBase : "";
  const situacao = valor && diaValido(valor) ? situacaoPrevisao(valor) : null;

  return (
    <Campo rotulo="Previsão de saída" htmlFor="previsao_saida">
      <input
        id="previsao_saida"
        name="previsao_saida"
        type="date"
        required
        value={valor}
        min={minimo ?? (base || undefined)}
        onChange={(e) => aoMudar(e.target.value)}
        className={classeInput}
      />
      {base && (
        <div className="flex flex-wrap gap-2">
          {ATALHOS.map((atalho) => {
            const dia = somarDias(base, atalho.dias);
            return (
              <button
                key={atalho.dias}
                type="button"
                onClick={() => aoMudar(dia)}
                aria-pressed={valor === dia}
                className={`h-9 rounded-full border px-3 text-sm font-medium transition-colors ${
                  valor === dia
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {atalho.rotulo}
              </button>
            );
          })}
        </div>
      )}
      {situacao && (
        <p className="text-xs">
          <span className={`rounded-full px-2 py-0.5 font-medium ${CORES_PREVISAO[situacao.nivel].selo}`}>
            {situacao.texto}
          </span>
          <span className="ml-2 text-slate-500">{situacao.data}</span>
        </p>
      )}
    </Campo>
  );
}
