"use client";

import Link from "next/link";
import { useMemo, useState, useTransition, type FormEvent } from "react";
import { Modal } from "@/components/modal";
import { Campo } from "@/components/campo";
import { MensagemErro } from "@/components/mensagem-erro";
import { useAvisar } from "@/components/avisos";
import {
  classeBotaoPrimario,
  classeBotaoSecundario,
  classeInput,
  classeTextarea,
} from "@/components/estilos";
import { agoraParaInput } from "@/lib/datas";
import { normalizar } from "@/lib/texto";
import { ALOJAMENTO_POR_SEXO, ALOJAMENTOS, NOME_ALOJAMENTO, NOME_SEXO } from "@/lib/tipos";
import type { PolicialResumo } from "@/lib/consultas";
import { registrarEntrada } from "../acoes-estadias";

const LIMITE_RESULTADOS = 30;

export function RegistrarEntrada({ policiais }: { policiais: PolicialResumo[] }) {
  const [aberto, setAberto] = useState(false);

  return (
    <>
      <button type="button" onClick={() => setAberto(true)} className={classeBotaoPrimario}>
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2}>
          <path d="M12 5v14M5 12h14" strokeLinecap="round" />
        </svg>
        Registrar entrada
      </button>
      <Modal aberto={aberto} aoFechar={() => setAberto(false)} titulo="Registrar entrada">
        <FormularioEntrada policiais={policiais} aoConcluir={() => setAberto(false)} />
      </Modal>
    </>
  );
}

function FormularioEntrada({
  policiais,
  aoConcluir,
}: {
  policiais: PolicialResumo[];
  aoConcluir: () => void;
}) {
  const avisar = useAvisar();
  const [busca, setBusca] = useState("");
  const [selecionado, setSelecionado] = useState<PolicialResumo | null>(null);
  const [alojamento, setAlojamento] = useState("");
  const [dataEntrada, setDataEntrada] = useState(agoraParaInput);
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, iniciarEnvio] = useTransition();

  const resultados = useMemo(() => {
    const termo = normalizar(busca);
    if (!termo) {
      return policiais.slice(0, LIMITE_RESULTADOS);
    }
    return policiais
      .filter((p) =>
        [p.nome_guerra, p.nome_completo, p.matricula, p.posto_graduacao].some((campo) =>
          normalizar(campo).includes(termo),
        ),
      )
      .slice(0, LIMITE_RESULTADOS);
  }, [busca, policiais]);

  const alojamentoCorreto = selecionado ? ALOJAMENTO_POR_SEXO[selecionado.sexo] : null;
  const alojamentoIncompativel = Boolean(
    selecionado && alojamento && alojamento !== alojamentoCorreto,
  );

  function selecionar(policial: PolicialResumo) {
    setSelecionado(policial);
    setAlojamento(ALOJAMENTO_POR_SEXO[policial.sexo]);
    setErro(null);
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!selecionado) {
      setErro("Selecione o policial.");
      return;
    }
    if (alojamentoIncompativel) {
      setErro("O alojamento não corresponde ao sexo do policial.");
      return;
    }
    const formData = new FormData(evento.currentTarget);
    setErro(null);
    iniciarEnvio(async () => {
      const resultado = await registrarEntrada(formData);
      if (resultado.ok) {
        avisar(resultado.mensagem ?? "Entrada registrada.");
        aoConcluir();
      } else {
        setErro(resultado.erro);
      }
    });
  }

  if (policiais.length === 0) {
    return (
      <div className="flex flex-col gap-4 text-sm text-slate-600">
        <p>
          Não há policiais disponíveis para entrada. Todos os policiais ativos já estão no
          alojamento ou ainda não há ninguém cadastrado.
        </p>
        <Link href="/policiais" className={classeBotaoSecundario}>
          Ir para Policiais
        </Link>
      </div>
    );
  }

  if (!selecionado) {
    return (
      <div className="flex flex-col gap-3">
        <Campo rotulo="Policial" htmlFor="busca-policial">
          <input
            id="busca-policial"
            type="search"
            autoFocus
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome, nome de guerra ou matrícula"
            className={classeInput}
          />
        </Campo>
        <ul className="flex flex-col divide-y divide-slate-100 rounded-lg border border-slate-200">
          {resultados.length === 0 && (
            <li className="px-3 py-4 text-center text-sm text-slate-500">
              Nenhum policial disponível encontrado.
            </li>
          )}
          {resultados.map((policial) => (
            <li key={policial.id}>
              <button
                type="button"
                onClick={() => selecionar(policial)}
                className="flex w-full items-center justify-between gap-3 px-3 py-3 text-left hover:bg-slate-50"
              >
                <span className="min-w-0">
                  <span className="block font-semibold text-slate-900">
                    {policial.posto_graduacao} {policial.nome_guerra}
                  </span>
                  <span className="block truncate text-xs text-slate-500">
                    {policial.nome_completo} · Mat. {policial.matricula}
                  </span>
                </span>
                <EtiquetaSexo sexo={policial.sexo} />
              </button>
            </li>
          ))}
        </ul>
        {resultados.length === LIMITE_RESULTADOS && (
          <p className="text-center text-xs text-slate-500">
            Mostrando os primeiros {LIMITE_RESULTADOS}. Refine a busca para encontrar outros.
          </p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4">
      <input type="hidden" name="policial_id" value={selecionado.id} />

      <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-3">
        <div className="min-w-0">
          <p className="font-semibold text-slate-900">
            {selecionado.posto_graduacao} {selecionado.nome_guerra}
          </p>
          <p className="truncate text-xs text-slate-500">
            {selecionado.nome_completo} · Mat. {selecionado.matricula}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSelecionado(null)}
          className="shrink-0 text-sm font-medium text-slate-700 underline underline-offset-2"
        >
          Trocar
        </button>
      </div>

      <Campo
        rotulo="Alojamento"
        htmlFor="alojamento"
        ajuda={`Definido pelo sexo do policial (${NOME_SEXO[selecionado.sexo]}).`}
      >
        <select
          id="alojamento"
          name="alojamento"
          value={alojamento}
          onChange={(e) => setAlojamento(e.target.value)}
          className={classeInput}
        >
          {ALOJAMENTOS.map((opcao) => (
            <option key={opcao} value={opcao} disabled={opcao !== alojamentoCorreto}>
              {NOME_ALOJAMENTO[opcao]}
              {opcao !== alojamentoCorreto ? " (incompatível com o sexo)" : ""}
            </option>
          ))}
        </select>
      </Campo>

      <Campo rotulo="Leito" htmlFor="leito" opcional>
        <input id="leito" name="leito" maxLength={30} placeholder="Ex.: 12 ou B-3" className={classeInput} />
      </Campo>

      <Campo rotulo="Data e hora da entrada" htmlFor="data_entrada" ajuda="Altere apenas se a entrada aconteceu antes.">
        <input
          id="data_entrada"
          name="data_entrada"
          type="datetime-local"
          required
          value={dataEntrada}
          max={agoraParaInput()}
          onChange={(e) => setDataEntrada(e.target.value)}
          className={classeInput}
        />
      </Campo>

      <Campo rotulo="Observação" htmlFor="observacao" opcional>
        <textarea id="observacao" name="observacao" maxLength={500} className={classeTextarea} />
      </Campo>

      <MensagemErro texto={erro} />

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={aoConcluir} className={classeBotaoSecundario}>
          Cancelar
        </button>
        <button type="submit" disabled={enviando || alojamentoIncompativel} className={classeBotaoPrimario}>
          {enviando ? "Registrando..." : "Registrar entrada"}
        </button>
      </div>
    </form>
  );
}

function EtiquetaSexo({ sexo }: { sexo: PolicialResumo["sexo"] }) {
  return (
    <span
      className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${
        sexo === "F" ? "bg-rose-100 text-rose-700" : "bg-sky-100 text-sky-700"
      }`}
    >
      {sexo === "F" ? "Fem." : "Masc."}
    </span>
  );
}
