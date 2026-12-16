"use client";

import { useActionState } from "react";
import { Campo } from "@/components/campo";
import { MensagemErro } from "@/components/mensagem-erro";
import { classeBotaoPrimario, classeInput } from "@/components/estilos";
import { definirSenha, type EstadoSenha } from "./actions";

const estadoInicial: EstadoSenha = {};

export function FormularioSenha() {
  const [estado, acao, enviando] = useActionState(definirSenha, estadoInicial);

  return (
    <form action={acao} className="flex flex-col gap-4">
      <Campo rotulo="Nova senha" htmlFor="senha" ajuda="Mínimo de 8 caracteres.">
        <input
          id="senha"
          name="senha"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          className={classeInput}
        />
      </Campo>
      <Campo rotulo="Confirme a nova senha" htmlFor="confirmacao">
        <input
          id="confirmacao"
          name="confirmacao"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          className={classeInput}
        />
      </Campo>
      <MensagemErro texto={estado.erro} />
      <button type="submit" disabled={enviando} className={`${classeBotaoPrimario} h-12 text-base`}>
        {enviando ? "Salvando..." : "Salvar senha e entrar"}
      </button>
    </form>
  );
}
