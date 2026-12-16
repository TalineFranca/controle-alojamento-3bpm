"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";
import { Modal } from "@/components/modal";
import { Campo } from "@/components/campo";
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
import type { ResultadoAcao } from "@/lib/tipos";
import type { SituacaoUsuario, UsuarioSistema } from "@/lib/consultas";
import {
  alterarBloqueio,
  cancelarConvite,
  convidarUsuario,
  reenviarConvite,
  renomearUsuario,
} from "./acoes";

const SELOS: Record<SituacaoUsuario, { rotulo: string; classe: string }> = {
  ativo: { rotulo: "Ativo", classe: "bg-emerald-100 text-emerald-800" },
  pendente: { rotulo: "Convite pendente", classe: "bg-amber-100 text-amber-800" },
  nunca_acessou: { rotulo: "Nunca acessou", classe: "bg-slate-100 text-slate-700" },
  bloqueado: { rotulo: "Acesso bloqueado", classe: "bg-red-100 text-red-800" },
};

type Dialogo =
  | { tipo: "convidar" }
  | { tipo: "renomear"; usuario: UsuarioSistema }
  | { tipo: "bloquear"; usuario: UsuarioSistema }
  | { tipo: "cancelar"; usuario: UsuarioSistema }
  | null;

export function ListaUsuarios({
  usuarios,
  idAtual,
}: {
  usuarios: UsuarioSistema[];
  idAtual: string;
}) {
  const avisar = useAvisar();
  const [dialogo, setDialogo] = useState<Dialogo>(null);
  const [processando, iniciar] = useTransition();
  const fechar = () => setDialogo(null);

  function executar(acao: () => Promise<ResultadoAcao>) {
    iniciar(async () => {
      const resultado = await acao();
      avisar(
        resultado.ok ? (resultado.mensagem ?? "Pronto.") : resultado.erro,
        resultado.ok ? "sucesso" : "erro",
      );
    });
  }

  return (
    <>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:justify-between">
        <Link href="/definir-senha" className={classeBotaoSecundario}>
          Alterar minha senha
        </Link>
        <button type="button" onClick={() => setDialogo({ tipo: "convidar" })} className={classeBotaoPrimario}>
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2}>
            <path d="M12 5v14M5 12h14" strokeLinecap="round" />
          </svg>
          Convidar usuário
        </button>
      </div>

      <ul className="flex flex-col gap-2">
        {usuarios.map((usuario) => {
          const ehVoce = usuario.id === idAtual;
          const selo = SELOS[usuario.situacao];
          const semAcesso = usuario.situacao === "pendente" || usuario.situacao === "nunca_acessou";
          return (
            <li
              key={usuario.id}
              className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold text-slate-900">{usuario.nome || "Sem nome"}</p>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${selo.classe}`}>
                    {selo.rotulo}
                  </span>
                  {ehVoce && (
                    <span className="rounded-full bg-slate-900 px-2 py-0.5 text-xs font-medium text-white">
                      Você
                    </span>
                  )}
                </div>
                <p className="mt-0.5 truncate text-sm text-slate-600">{usuario.email}</p>
                <p className="text-xs text-slate-500">
                  {usuario.ultimoAcesso
                    ? `Último acesso: ${formatarDataHora(usuario.ultimoAcesso)}`
                    : usuario.convidadoEm
                      ? `Convidado em ${formatarDataHora(usuario.convidadoEm)}`
                      : "Ainda não acessou"}
                </p>
              </div>

              <div className="grid shrink-0 grid-cols-2 gap-2 sm:flex">
                <button
                  type="button"
                  onClick={() => setDialogo({ tipo: "renomear", usuario })}
                  className={`${classeBotaoSecundario} h-10`}
                >
                  Editar nome
                </button>
                {usuario.situacao === "pendente" && (
                  <button
                    type="button"
                    disabled={processando}
                    onClick={() => executar(() => reenviarConvite(usuario.id))}
                    className={`${classeBotaoSecundario} h-10`}
                  >
                    Reenviar convite
                  </button>
                )}
                {!ehVoce && semAcesso && (
                  <button
                    type="button"
                    onClick={() => setDialogo({ tipo: "cancelar", usuario })}
                    className={`${classeBotaoPerigoSutil} h-10`}
                  >
                    {usuario.situacao === "pendente" ? "Cancelar convite" : "Remover"}
                  </button>
                )}
                {!ehVoce && !semAcesso && usuario.situacao !== "bloqueado" && (
                  <button
                    type="button"
                    onClick={() => setDialogo({ tipo: "bloquear", usuario })}
                    className={`${classeBotaoPerigoSutil} h-10`}
                  >
                    Bloquear acesso
                  </button>
                )}
                {!ehVoce && usuario.situacao === "bloqueado" && (
                  <button
                    type="button"
                    disabled={processando}
                    onClick={() => executar(() => alterarBloqueio(usuario.id, false))}
                    className={`${classeBotaoSecundario} h-10`}
                  >
                    Liberar acesso
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ul>

      <Modal aberto={dialogo?.tipo === "convidar"} aoFechar={fechar} titulo="Convidar usuário">
        <FormularioConvite aoConcluir={fechar} />
      </Modal>

      <Modal aberto={dialogo?.tipo === "renomear"} aoFechar={fechar} titulo="Editar nome">
        {dialogo?.tipo === "renomear" && (
          <FormularioNome usuario={dialogo.usuario} aoConcluir={fechar} />
        )}
      </Modal>

      <Modal aberto={dialogo?.tipo === "bloquear"} aoFechar={fechar} titulo="Bloquear acesso">
        {dialogo?.tipo === "bloquear" && (
          <Confirmacao
            texto={
              <>
                Bloquear o acesso de <strong>{dialogo.usuario.nome || dialogo.usuario.email}</strong>?
                A pessoa não conseguirá mais entrar no sistema. Os registros feitos por ela
                continuam no histórico, e você pode liberar o acesso depois.
              </>
            }
            rotulo="Bloquear acesso"
            acao={() => alterarBloqueio(dialogo.usuario.id, true)}
            aoConcluir={fechar}
          />
        )}
      </Modal>

      <Modal
        aberto={dialogo?.tipo === "cancelar"}
        aoFechar={fechar}
        titulo={dialogo?.tipo === "cancelar" && dialogo.usuario.situacao === "pendente" ? "Cancelar convite" : "Remover usuário"}
      >
        {dialogo?.tipo === "cancelar" && (
          <Confirmacao
            texto={
              <>
                Remover <strong>{dialogo.usuario.email}</strong>? O link de convite deixa de
                funcionar. Você pode convidar de novo depois.
              </>
            }
            rotulo="Remover"
            acao={() => cancelarConvite(dialogo.usuario.id)}
            aoConcluir={fechar}
          />
        )}
      </Modal>
    </>
  );
}

function FormularioConvite({ aoConcluir }: { aoConcluir: () => void }) {
  const avisar = useAvisar();
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, iniciar] = useTransition();

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formData = new FormData(evento.currentTarget);
    setErro(null);
    iniciar(async () => {
      const resultado = await convidarUsuario(formData);
      if (resultado.ok) {
        avisar(resultado.mensagem ?? "Convite enviado.");
        aoConcluir();
      } else {
        setErro(resultado.erro);
      }
    });
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4">
      <p className="text-sm text-slate-600">
        A pessoa vai receber um e-mail com um link para criar a própria senha e entrar no sistema.
      </p>
      <Campo rotulo="Nome" htmlFor="convite-nome" ajuda="Como vai aparecer no histórico. Ex.: 3º Sgt Fulano">
        <input id="convite-nome" name="nome" required maxLength={80} autoComplete="off" className={classeInput} />
      </Campo>
      <Campo rotulo="E-mail" htmlFor="convite-email">
        <input
          id="convite-email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="off"
          required
          className={classeInput}
        />
      </Campo>
      <MensagemErro texto={erro} />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={aoConcluir} className={classeBotaoSecundario}>
          Cancelar
        </button>
        <button type="submit" disabled={enviando} className={classeBotaoPrimario}>
          {enviando ? "Enviando..." : "Enviar convite"}
        </button>
      </div>
    </form>
  );
}

function FormularioNome({ usuario, aoConcluir }: { usuario: UsuarioSistema; aoConcluir: () => void }) {
  const avisar = useAvisar();
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, iniciar] = useTransition();

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const formData = new FormData(evento.currentTarget);
    setErro(null);
    iniciar(async () => {
      const resultado = await renomearUsuario(formData);
      if (resultado.ok) {
        avisar(resultado.mensagem ?? "Nome atualizado.");
        aoConcluir();
      } else {
        setErro(resultado.erro);
      }
    });
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4">
      <input type="hidden" name="id" value={usuario.id} />
      <p className="text-sm text-slate-600">{usuario.email}</p>
      <Campo rotulo="Nome" htmlFor="usuario-nome" ajuda="Como vai aparecer no histórico.">
        <input
          id="usuario-nome"
          name="nome"
          required
          maxLength={80}
          defaultValue={usuario.nome ?? ""}
          autoComplete="off"
          className={classeInput}
        />
      </Campo>
      <MensagemErro texto={erro} />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={aoConcluir} className={classeBotaoSecundario}>
          Cancelar
        </button>
        <button type="submit" disabled={enviando} className={classeBotaoPrimario}>
          {enviando ? "Salvando..." : "Salvar"}
        </button>
      </div>
    </form>
  );
}

function Confirmacao({
  texto,
  rotulo,
  acao,
  aoConcluir,
}: {
  texto: React.ReactNode;
  rotulo: string;
  acao: () => Promise<ResultadoAcao>;
  aoConcluir: () => void;
}) {
  const avisar = useAvisar();
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, iniciar] = useTransition();

  function confirmar() {
    setErro(null);
    iniciar(async () => {
      const resultado = await acao();
      if (resultado.ok) {
        avisar(resultado.mensagem ?? "Pronto.");
        aoConcluir();
      } else {
        setErro(resultado.erro);
      }
    });
  }

  return (
    <div className="flex flex-col gap-4 text-sm text-slate-700">
      <p>{texto}</p>
      <MensagemErro texto={erro} />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={aoConcluir} className={classeBotaoSecundario}>
          Voltar
        </button>
        <button type="button" disabled={enviando} onClick={confirmar} className={classeBotaoPerigo}>
          {enviando ? "Aguarde..." : rotulo}
        </button>
      </div>
    </div>
  );
}
