"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { EmailOtpType } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { traduzirErroAuth } from "@/lib/erros-auth";
import { classeBotaoPrimario } from "@/components/estilos";

async function confirmar(): Promise<string | null> {
  const url = new URL(window.location.href);
  const hash = new URLSearchParams(url.hash.slice(1));
  const consulta = url.searchParams;

  const codigoErro = hash.get("error_code") ?? consulta.get("error_code");
  if (codigoErro || hash.get("error") || consulta.get("error")) {
    return traduzirErroAuth(codigoErro ?? "otp_expired");
  }

  const supabase = createClient();
  const tokenHash = consulta.get("token_hash");
  const tipo = consulta.get("type");
  const codigo = consulta.get("code");
  const accessToken = hash.get("access_token");
  const refreshToken = hash.get("refresh_token");

  if (tokenHash && tipo) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash: tokenHash,
      type: tipo as EmailOtpType,
    });
    return error ? traduzirErroAuth(error.code, error.message) : null;
  }

  if (accessToken && refreshToken) {
    const { error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    return error ? traduzirErroAuth(error.code, error.message) : null;
  }

  if (codigo) {
    const { error } = await supabase.auth.exchangeCodeForSession(codigo);
    return error
      ? "Abra o link no mesmo aparelho e navegador em que você pediu a recuperação de senha, ou peça um novo link."
      : null;
  }

  return "Link de acesso inválido. Peça um novo.";
}

export function ConfirmarAcesso() {
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    let ativo = true;
    confirmar().then((mensagem) => {
      if (!ativo) {
        return;
      }
      if (mensagem) {
        setErro(mensagem);
      } else {
        window.location.replace("/definir-senha");
      }
    });
    return () => {
      ativo = false;
    };
  }, []);

  if (erro) {
    return (
      <div className="flex flex-col gap-4 text-center">
        <p className="text-base font-semibold text-slate-900">Não foi possível confirmar o acesso</p>
        <p className="text-sm text-slate-600">{erro}</p>
        <Link href="/login" className={classeBotaoPrimario}>
          Ir para o login
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3 py-4 text-center" aria-busy="true">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />
      <p className="text-sm text-slate-600">Confirmando seu acesso...</p>
    </div>
  );
}
