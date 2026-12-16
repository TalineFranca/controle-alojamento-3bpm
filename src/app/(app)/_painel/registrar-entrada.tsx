"use client";

import { useMemo, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Modal } from "@/components/modal";
import { Campo } from "@/components/campo";
import { MensagemErro } from "@/components/mensagem-erro";
import { useAvisar } from "@/components/avisos";
import { CORES_ALOJAMENTO, CORES_SEXO } from "@/components/cores";
import {
  classeBotaoPrimario,
  classeBotaoSecundario,
  classeInput,
  classeTextarea,
} from "@/components/estilos";
import { agoraParaInput } from "@/lib/datas";
import { formatarTelefone } from "@/lib/telefone";
import { normalizar } from "@/lib/texto";
import { MAX_IDENTIFICACAO, MAX_TELEFONE } from "@/lib/validacao-policial";
import { ALOJAMENTO_POR_SEXO, NOME_ALOJAMENTO, NOME_SEXO, type Sexo } from "@/lib/tipos";
import type { PolicialResumo } from "@/lib/consultas";
import { registrarEntrada } from "../acoes-estadias";
import { CampoPrevisao } from "./campo-previsao";

const LIMITE_RESULTADOS = 30;

type Modo = "existente" | "novo";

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
  const [modo, setModo] = useState<Modo>(policiais.length > 0 ? "existente" : "novo");
  const [busca, setBusca] = useState("");
  const [selecionado, setSelecionado] = useState<PolicialResumo | null>(null);
  const [identificacao, setIdentificacao] = useState("");
  const [telefone, setTelefone] = useState("");
  const [sexoNovo, setSexoNovo] = useState<Sexo | "">("");
  const [dataEntrada, setDataEntrada] = useState(agoraParaInput);
  const [previsao, setPrevisao] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, iniciarEnvio] = useTransition();

  const resultados = useMemo(() => {
    const termo = normalizar(busca);
    const filtrados = termo
      ? policiais.filter((p) => normalizar(p.identificacao).includes(termo))
      : policiais;
    return filtrados.slice(0, LIMITE_RESULTADOS);
  }, [busca, policiais]);

  const sexo: Sexo | "" = modo === "novo" ? sexoNovo : (selecionado?.sexo ?? "");

  function trocarModo(novo: Modo) {
    setModo(novo);
    setErro(null);
    if (novo === "novo" && !identificacao && busca.trim()) {
      setIdentificacao(busca.trim());
    }
  }

  function selecionar(policial: PolicialResumo) {
    setSelecionado(policial);
    setErro(null);
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (modo === "existente" && !selecionado) {
      setErro("Selecione o policial.");
      return;
    }
    if (modo === "novo" && !sexoNovo) {
      setErro("Selecione o sexo do policial.");
      return;
    }
    if (!previsao) {
      setErro("Informe a previsão de saída.");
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

  const mostrarFormulario = modo === "novo" || selecionado !== null;

  return (
    <div className="flex flex-col gap-4">
      {!selecionado && (
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1" role="tablist">
          <BotaoAba ativo={modo === "existente"} onClick={() => trocarModo("existente")}>
            Já cadastrado
          </BotaoAba>
          <BotaoAba ativo={modo === "novo"} onClick={() => trocarModo("novo")}>
            Novo policial
          </BotaoAba>
        </div>
      )}

      {modo === "existente" && !selecionado && (
        <div className="flex flex-col gap-3">
          <Campo rotulo="Buscar policial" htmlFor="busca-policial">
            <input
              id="busca-policial"
              type="search"
              autoFocus
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Nome, posto ou matrícula"
              className={classeInput}
            />
          </Campo>
          <ul className="flex flex-col divide-y divide-slate-100 rounded-lg border border-slate-200">
            {resultados.length === 0 && (
              <li className="px-3 py-4 text-center text-sm text-slate-500">
                {policiais.length === 0
                  ? "Nenhum policial disponível. Todos já estão no alojamento ou ninguém foi cadastrado."
                  : "Nenhum policial disponível encontrado."}
              </li>
            )}
            {resultados.map((policial) => (
              <li key={policial.id}>
                <button
                  type="button"
                  onClick={() => selecionar(policial)}
                  className="flex w-full items-center justify-between gap-3 px-3 py-3 text-left hover:bg-slate-50"
                >
                  <span className="min-w-0 font-semibold text-slate-900">
                    {policial.identificacao}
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
          <button
            type="button"
            onClick={() => trocarModo("novo")}
            className="rounded-lg border border-dashed border-slate-300 px-3 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            {busca.trim()
              ? `Não encontrou? Cadastrar “${busca.trim()}” como novo policial`
              : "Não encontrou? Cadastrar novo policial"}
          </button>
        </div>
      )}

      {mostrarFormulario && (
        <form onSubmit={enviar} className="flex flex-col gap-4">
          <input type="hidden" name="modo" value={modo} />

          {modo === "existente" && selecionado && (
            <>
              <input type="hidden" name="policial_id" value={selecionado.id} />
              <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-3">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">{selecionado.identificacao}</p>
                  <p className="text-xs text-slate-500">{NOME_SEXO[selecionado.sexo]}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelecionado(null)}
                  className="shrink-0 text-sm font-medium text-slate-700 underline underline-offset-2"
                >
                  Trocar
                </button>
              </div>
            </>
          )}

          {modo === "novo" && (
            <>
              <Campo
                rotulo="Identificação"
                htmlFor="identificacao"
                ajuda="Posto/graduação, matrícula e nome. O policial fica salvo para as próximas vezes."
              >
                <input
                  id="identificacao"
                  name="identificacao"
                  required
                  autoFocus
                  maxLength={MAX_IDENTIFICACAO}
                  autoComplete="off"
                  autoCapitalize="words"
                  placeholder="Ex.: 3º Sgt 12345 Fulano de Tal"
                  value={identificacao}
                  onChange={(e) => setIdentificacao(e.target.value)}
                  className={classeInput}
                />
              </Campo>

              <Campo rotulo="Telefone" htmlFor="telefone" opcional>
                <input
                  id="telefone"
                  name="telefone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="off"
                  maxLength={MAX_TELEFONE}
                  placeholder="(00) 00000-0000"
                  value={telefone}
                  onChange={(e) => setTelefone(formatarTelefone(e.target.value))}
                  className={classeInput}
                />
              </Campo>

              <fieldset className="flex flex-col gap-1.5">
                <legend className="mb-1.5 text-sm font-medium text-slate-700">Sexo</legend>
                <div className="grid grid-cols-2 gap-3">
                  {(["F", "M"] as const).map((opcao) => (
                    <label
                      key={opcao}
                      className={`flex h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border text-sm font-medium transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-slate-900/30 ${
                        sexoNovo === opcao
                          ? CORES_SEXO[opcao].opcao
                          : "border-slate-300 bg-white text-slate-700"
                      }`}
                    >
                      <input
                        type="radio"
                        name="sexo"
                        value={opcao}
                        checked={sexoNovo === opcao}
                        onChange={() => {
                          setSexoNovo(opcao);
                          setErro(null);
                        }}
                        className="sr-only"
                      />
                      {NOME_SEXO[opcao]}
                    </label>
                  ))}
                </div>
              </fieldset>
            </>
          )}

          <ResumoAlojamento sexo={sexo} />

          <Campo rotulo="Leito" htmlFor="leito" opcional>
            <input id="leito" name="leito" maxLength={30} placeholder="Ex.: 12 ou B-3" className={classeInput} />
          </Campo>

          <Campo
            rotulo="Data e hora da entrada"
            htmlFor="data_entrada"
            ajuda="Altere apenas se a entrada aconteceu antes."
          >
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

          <CampoPrevisao
            valor={previsao}
            aoMudar={(valor) => {
              setPrevisao(valor);
              setErro(null);
            }}
            diaBase={dataEntrada.slice(0, 10)}
          />

          <Campo rotulo="Observação" htmlFor="observacao" opcional>
            <textarea id="observacao" name="observacao" maxLength={500} className={classeTextarea} />
          </Campo>

          <MensagemErro texto={erro} />

          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" onClick={aoConcluir} className={classeBotaoSecundario}>
              Cancelar
            </button>
            <button type="submit" disabled={enviando} className={classeBotaoPrimario}>
              {enviando
                ? "Registrando..."
                : modo === "novo"
                  ? "Cadastrar e registrar entrada"
                  : "Registrar entrada"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

function BotaoAba({
  ativo,
  onClick,
  children,
}: {
  ativo: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={ativo}
      onClick={onClick}
      className={`h-10 rounded-lg text-sm font-semibold transition-colors ${
        ativo ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
      }`}
    >
      {children}
    </button>
  );
}

function ResumoAlojamento({ sexo }: { sexo: Sexo | "" }) {
  if (!sexo) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 px-3 py-3 text-sm text-slate-500">
        Escolha o sexo para definir o alojamento.
      </p>
    );
  }
  const alojamento = ALOJAMENTO_POR_SEXO[sexo];
  return (
    <div className={`flex items-center gap-2 rounded-lg border px-3 py-3 text-sm ${CORES_ALOJAMENTO[alojamento].opcao}`}>
      <span className={`h-2.5 w-2.5 rounded-full ${CORES_ALOJAMENTO[alojamento].ponto}`} aria-hidden="true" />
      <span>
        Vai para o <strong>Alojamento {NOME_ALOJAMENTO[alojamento]}</strong>
      </span>
    </div>
  );
}

function EtiquetaSexo({ sexo }: { sexo: Sexo }) {
  return (
    <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-medium ${CORES_SEXO[sexo].selo}`}>
      {sexo === "F" ? "Fem." : "Masc."}
    </span>
  );
}
