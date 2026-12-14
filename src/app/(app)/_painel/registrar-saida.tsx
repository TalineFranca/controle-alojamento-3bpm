"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Modal } from "@/components/modal";
import { Campo } from "@/components/campo";
import { MensagemErro } from "@/components/mensagem-erro";
import { useAvisar } from "@/components/avisos";
import {
  classeBotaoPerigo,
  classeBotaoPerigoSutil,
  classeBotaoSecundario,
  classeInput,
} from "@/components/estilos";
import { agoraParaInput, dataParaInput, formatarDataHora } from "@/lib/datas";
import type { EstadiaAberta } from "@/lib/consultas";
import { registrarSaida } from "../acoes-estadias";

export function RegistrarSaida({ estadia }: { estadia: EstadiaAberta }) {
  const [aberto, setAberto] = useState(false);
  const nome = `${estadia.policial.posto_graduacao} ${estadia.policial.nome_guerra}`;

  return (
    <>
      <button
        type="button"
        onClick={() => setAberto(true)}
        className={`${classeBotaoPerigoSutil} h-10 w-full sm:w-auto`}
        aria-label={`Registrar saída de ${nome}`}
      >
        Registrar saída
      </button>
      <Modal aberto={aberto} aoFechar={() => setAberto(false)} titulo="Registrar saída">
        <FormularioSaida estadia={estadia} nome={nome} aoConcluir={() => setAberto(false)} />
      </Modal>
    </>
  );
}

function FormularioSaida({
  estadia,
  nome,
  aoConcluir,
}: {
  estadia: EstadiaAberta;
  nome: string;
  aoConcluir: () => void;
}) {
  const avisar = useAvisar();
  const [dataSaida, setDataSaida] = useState(agoraParaInput);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, iniciarEnvio] = useTransition();

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formData = new FormData(evento.currentTarget);
    setErro(null);
    iniciarEnvio(async () => {
      const resultado = await registrarSaida(formData);
      if (resultado.ok) {
        avisar(resultado.mensagem ?? "Saída registrada.");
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

      <Campo rotulo="Data e hora da saída" htmlFor="data_saida" ajuda="Altere apenas se a saída aconteceu antes.">
        <input
          id="data_saida"
          name="data_saida"
          type="datetime-local"
          required
          value={dataSaida}
          min={`${dataParaInput(estadia.data_entrada)}T00:00`}
          max={agoraParaInput()}
          onChange={(e) => setDataSaida(e.target.value)}
          className={classeInput}
        />
      </Campo>

      <MensagemErro texto={erro} />

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={aoConcluir} className={classeBotaoSecundario}>
          Cancelar
        </button>
        <button type="submit" disabled={enviando} className={classeBotaoPerigo}>
          {enviando ? "Registrando..." : "Confirmar saída"}
        </button>
      </div>
    </form>
  );
}
