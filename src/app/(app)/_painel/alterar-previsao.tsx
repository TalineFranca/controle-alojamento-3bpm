"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Modal } from "@/components/modal";
import { MensagemErro } from "@/components/mensagem-erro";
import { useAvisar } from "@/components/avisos";
import { classeBotaoPrimario, classeBotaoSecundario } from "@/components/estilos";
import { dataParaInput, formatarDataHora, hojeParaInput } from "@/lib/datas";
import type { EstadiaAberta } from "@/lib/consultas";
import { alterarPrevisao } from "../acoes-estadias";
import { CampoPrevisao } from "./campo-previsao";

export function AlterarPrevisao({ estadia }: { estadia: EstadiaAberta }) {
  const [aberto, setAberto] = useState(false);
  const nome = estadia.policial.identificacao;

  return (
    <>
      <button
        type="button"
        onClick={() => setAberto(true)}
        className={`${classeBotaoSecundario} h-10 w-full sm:w-auto`}
        aria-label={`Alterar previsão de saída de ${nome}`}
      >
        {estadia.previsao_saida ? "Alterar previsão" : "Definir previsão"}
      </button>
      <Modal aberto={aberto} aoFechar={() => setAberto(false)} titulo="Previsão de saída">
        <FormularioPrevisao estadia={estadia} nome={nome} aoConcluir={() => setAberto(false)} />
      </Modal>
    </>
  );
}

function FormularioPrevisao({
  estadia,
  nome,
  aoConcluir,
}: {
  estadia: EstadiaAberta;
  nome: string;
  aoConcluir: () => void;
}) {
  const avisar = useAvisar();
  const [previsao, setPrevisao] = useState(estadia.previsao_saida ?? "");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, iniciarEnvio] = useTransition();

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!previsao) {
      setErro("Informe a previsão de saída.");
      return;
    }
    const formData = new FormData(evento.currentTarget);
    setErro(null);
    iniciarEnvio(async () => {
      const resultado = await alterarPrevisao(formData);
      if (resultado.ok) {
        avisar(resultado.mensagem ?? "Previsão atualizada.");
        aoConcluir();
      } else {
        setErro(resultado.erro);
      }
    });
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4">
      <input type="hidden" name="estadia_id" value={estadia.id} />

      <div className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-3 text-sm">
        <p className="text-base font-semibold text-slate-900">{nome}</p>
        <p className="text-slate-600">
          No alojamento desde {formatarDataHora(estadia.data_entrada)}
          {estadia.leito ? ` · Leito ${estadia.leito}` : ""}
        </p>
      </div>

      <CampoPrevisao
        valor={previsao}
        aoMudar={(valor) => {
          setPrevisao(valor);
          setErro(null);
        }}
        diaBase={hojeParaInput()}
        minimo={dataParaInput(estadia.data_entrada)}
      />

      <MensagemErro texto={erro} />

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={aoConcluir} className={classeBotaoSecundario}>
          Cancelar
        </button>
        <button type="submit" disabled={enviando} className={classeBotaoPrimario}>
          {enviando ? "Salvando..." : "Salvar previsão"}
        </button>
      </div>
    </form>
  );
}
