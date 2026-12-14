"use client";

import { useMemo, useState, useTransition } from "react";
import { Modal } from "@/components/modal";
import { MensagemErro } from "@/components/mensagem-erro";
import { useAvisar } from "@/components/avisos";
import {
  classeBotaoPerigo,
  classeBotaoPerigoSutil,
  classeBotaoPrimario,
  classeBotaoSecundario,
  classeInput,
} from "@/components/estilos";
import { formatarDataHora } from "@/lib/datas";
import { linkTelefone } from "@/lib/telefone";
import { normalizar } from "@/lib/texto";
import { NOME_ALOJAMENTO, NOME_SEXO, type Alojamento, type Policial } from "@/lib/tipos";
import { alterarSituacaoPolicial } from "./acoes";
import { FormularioPolicial } from "./formulario-policial";

export type SituacaoAtual = {
  alojamento: Alojamento;
  leito: string | null;
  data_entrada: string;
};

type PolicialComSituacao = Policial & { situacao: SituacaoAtual | null };

type Filtro = "ativos" | "desativados" | "todos";

const FILTROS: { valor: Filtro; rotulo: string }[] = [
  { valor: "ativos", rotulo: "Ativos" },
  { valor: "desativados", rotulo: "Desativados" },
  { valor: "todos", rotulo: "Todos" },
];

type Dialogo =
  | { tipo: "novo" }
  | { tipo: "editar"; policial: PolicialComSituacao }
  | { tipo: "desativar"; policial: PolicialComSituacao }
  | null;

export function ListaPoliciais({ policiais }: { policiais: PolicialComSituacao[] }) {
  const avisar = useAvisar();
  const [busca, setBusca] = useState("");
  const [filtro, setFiltro] = useState<Filtro>("ativos");
  const [dialogo, setDialogo] = useState<Dialogo>(null);
  const [reativando, iniciarReativacao] = useTransition();

  const contagem = useMemo(
    () => ({
      ativos: policiais.filter((p) => p.ativo).length,
      desativados: policiais.filter((p) => !p.ativo).length,
      todos: policiais.length,
    }),
    [policiais],
  );

  const filtrados = useMemo(() => {
    const termo = normalizar(busca);
    return policiais.filter((p) => {
      if (filtro === "ativos" && !p.ativo) return false;
      if (filtro === "desativados" && p.ativo) return false;
      if (!termo) return true;
      return [p.nome_completo, p.nome_guerra, p.matricula].some((campo) =>
        normalizar(campo).includes(termo),
      );
    });
  }, [policiais, busca, filtro]);

  function reativar(policial: PolicialComSituacao) {
    iniciarReativacao(async () => {
      const resultado = await alterarSituacaoPolicial(policial.id, true);
      avisar(resultado.ok ? (resultado.mensagem ?? "Policial reativado.") : resultado.erro, resultado.ok ? "sucesso" : "erro");
    });
  }

  const fechar = () => setDialogo(null);

  return (
    <>
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative sm:max-w-sm sm:flex-1">
          <svg
            viewBox="0 0 24 24"
            className="pointer-events-none absolute top-1/2 left-3 h-5 w-5 -translate-y-1/2 text-slate-400"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            aria-hidden="true"
          >
            <path d="M21 21l-4.35-4.35M11 18a7 7 0 100-14 7 7 0 000 14z" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por nome, nome de guerra ou matrícula"
            aria-label="Buscar policial"
            className={`${classeInput} pl-10`}
          />
        </div>
        <button type="button" onClick={() => setDialogo({ tipo: "novo" })} className={classeBotaoPrimario}>
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
          Cadastrar policial
        </button>
      </div>

      <div className="mb-4 flex gap-1 rounded-lg bg-slate-200 p-1" role="tablist" aria-label="Filtrar policiais">
        {FILTROS.map((opcao) => (
          <button
            key={opcao.valor}
            type="button"
            role="tab"
            aria-selected={filtro === opcao.valor}
            onClick={() => setFiltro(opcao.valor)}
            className={`flex-1 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
              filtro === opcao.valor ? "bg-white text-slate-900 shadow-sm" : "text-slate-600"
            }`}
          >
            {opcao.rotulo} <span className="text-slate-400">({contagem[opcao.valor]})</span>
          </button>
        ))}
      </div>

      {filtrados.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-10 text-center text-sm text-slate-500">
          {policiais.length === 0
            ? "Nenhum policial cadastrado ainda. Toque em “Cadastrar policial” para começar."
            : "Nenhum policial encontrado com esses filtros."}
        </p>
      ) : (
        <ul className="flex flex-col gap-2">
          {filtrados.map((policial) => {
            const telefone = policial.telefone ? linkTelefone(policial.telefone) : null;
            return (
              <li
                key={policial.id}
                className={`flex flex-col gap-3 rounded-xl border bg-white p-4 sm:flex-row sm:items-center sm:justify-between ${
                  policial.ativo ? "border-slate-200" : "border-slate-200 opacity-70"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold text-slate-900">
                      {policial.posto_graduacao} {policial.nome_guerra}
                    </p>
                    <SeloSituacao policial={policial} />
                  </div>
                  <p className="mt-0.5 truncate text-sm text-slate-600">{policial.nome_completo}</p>
                  <p className="text-xs text-slate-500">
                    Mat. {policial.matricula} · {NOME_SEXO[policial.sexo]}
                    {policial.telefone && (
                      <>
                        {" · "}
                        {telefone ? (
                          <a href={telefone} className="underline underline-offset-2">
                            {policial.telefone}
                          </a>
                        ) : (
                          policial.telefone
                        )}
                      </>
                    )}
                  </p>
                  {policial.situacao && (
                    <p className="mt-1 text-xs text-slate-500">
                      {policial.situacao.leito ? `Leito ${policial.situacao.leito} · ` : ""}
                      desde {formatarDataHora(policial.situacao.data_entrada)}
                    </p>
                  )}
                </div>

                <div className="grid shrink-0 grid-cols-2 gap-2 sm:flex">
                  <button
                    type="button"
                    onClick={() => setDialogo({ tipo: "editar", policial })}
                    className={`${classeBotaoSecundario} h-10`}
                  >
                    Editar
                  </button>
                  {policial.ativo ? (
                    <button
                      type="button"
                      onClick={() => setDialogo({ tipo: "desativar", policial })}
                      className={`${classeBotaoPerigoSutil} h-10`}
                    >
                      Desativar
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={reativando}
                      onClick={() => reativar(policial)}
                      className={`${classeBotaoSecundario} h-10`}
                    >
                      Reativar
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <Modal aberto={dialogo?.tipo === "novo"} aoFechar={fechar} titulo="Cadastrar policial">
        <FormularioPolicial aoConcluir={fechar} />
      </Modal>

      <Modal aberto={dialogo?.tipo === "editar"} aoFechar={fechar} titulo="Editar policial">
        {dialogo?.tipo === "editar" && (
          <FormularioPolicial
            policial={dialogo.policial}
            alojamentoAtual={dialogo.policial.situacao?.alojamento ?? null}
            aoConcluir={fechar}
          />
        )}
      </Modal>

      <Modal aberto={dialogo?.tipo === "desativar"} aoFechar={fechar} titulo="Desativar policial">
        {dialogo?.tipo === "desativar" && (
          <ConfirmarDesativacao policial={dialogo.policial} aoConcluir={fechar} />
        )}
      </Modal>
    </>
  );
}

function SeloSituacao({ policial }: { policial: PolicialComSituacao }) {
  if (!policial.ativo) {
    return (
      <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700">
        Desativado
      </span>
    );
  }
  if (policial.situacao) {
    const feminino = policial.situacao.alojamento === "FEMININO";
    return (
      <span
        className={`rounded-full px-2 py-0.5 text-xs font-medium ${
          feminino ? "bg-rose-100 text-rose-700" : "bg-sky-100 text-sky-700"
        }`}
      >
        No Alojamento {NOME_ALOJAMENTO[policial.situacao.alojamento]}
      </span>
    );
  }
  return (
    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
      Fora do alojamento
    </span>
  );
}

function ConfirmarDesativacao({
  policial,
  aoConcluir,
}: {
  policial: PolicialComSituacao;
  aoConcluir: () => void;
}) {
  const avisar = useAvisar();
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, iniciarEnvio] = useTransition();
  const nome = `${policial.posto_graduacao} ${policial.nome_guerra}`;

  function confirmar() {
    setErro(null);
    iniciarEnvio(async () => {
      const resultado = await alterarSituacaoPolicial(policial.id, false);
      if (resultado.ok) {
        avisar(resultado.mensagem ?? "Policial desativado.");
        aoConcluir();
      } else {
        setErro(resultado.erro);
      }
    });
  }

  if (policial.situacao) {
    return (
      <div className="flex flex-col gap-4 text-sm text-slate-700">
        <p>
          <strong>{nome}</strong> está no Alojamento{" "}
          {NOME_ALOJAMENTO[policial.situacao.alojamento]}. Registre a saída no Painel antes de
          desativar.
        </p>
        <button type="button" onClick={aoConcluir} className={classeBotaoSecundario}>
          Entendi
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 text-sm text-slate-700">
      <p>
        Desativar <strong>{nome}</strong>? O policial deixa de aparecer para novas entradas, mas
        todo o histórico é mantido. Você pode reativá-lo depois.
      </p>
      <MensagemErro texto={erro} />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={aoConcluir} className={classeBotaoSecundario}>
          Cancelar
        </button>
        <button type="button" disabled={enviando} onClick={confirmar} className={classeBotaoPerigo}>
          {enviando ? "Desativando..." : "Desativar"}
        </button>
      </div>
    </div>
  );
}
