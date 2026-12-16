"use client";

import { useActionState } from "react";
import { Campo } from "@/components/campo";
import { MensagemErro } from "@/components/mensagem-erro";
import { classeBotaoPrimario, classeInput } from "@/components/estilos";
import { solicitarRecuperacao, type EstadoRecuperacao } from "./actions";

const estadoInicial: EstadoRecuperacao = {};

export function FormularioRecuperacao() {
  const [estado, acao, enviando] = useActionState(solicitarRecuperacao, estadoInicial);

  if (estado.enviado) {
    return (
      <div className="flex flex-col gap-2 text-sm text-slate-700">
        <p className="text-base font-semibold text-slate-900">Verifique seu e-mail</p>
        <p>
          Se <strong>{estado.email}</strong> estiver cadastrado, você vai receber um link para
          criar uma nova senha. Confira também a caixa de spam.
        </p>
      </div>
    );
  }

  return (
    <form action={acao} className="flex flex-col gap-4">
      <p className="text-sm text-slate-600">
        Informe o e-mail que você usa para entrar. Vamos enviar um link para criar uma nova senha.
      </p>
      <Campo rotulo="E-mail" htmlFor="email">
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          defaultValue={estado.email}
          className={classeInput}
        />
      </Campo>
      <MensagemErro texto={estado.erro} />
      <button type="submit" disabled={enviando} className={`${classeBotaoPrimario} h-12 text-base`}>
        {enviando ? "Enviando..." : "Enviar link"}
      </button>
    </form>
  );
}
