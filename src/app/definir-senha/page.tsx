import type { Metadata } from "next";
import Link from "next/link";
import { exigirUsuario } from "@/lib/auth";
import { TelaAutenticacao } from "@/components/tela-autenticacao";
import { FormularioSenha } from "./formulario-senha";

export const metadata: Metadata = {
  title: "Definir senha | Controle de Alojamento - 3º BPM",
};

export default async function DefinirSenhaPage() {
  const usuario = await exigirUsuario();

  return (
    <TelaAutenticacao
      subtitulo="Definir senha"
      rodape={
        <Link href="/" className="underline underline-offset-2">
          Voltar ao painel sem alterar
        </Link>
      }
    >
      <p className="mb-4 text-sm text-slate-600">
        Crie uma senha para <strong className="text-slate-900">{usuario.email}</strong>. Você vai
        usá-la para entrar no sistema.
      </p>
      <FormularioSenha />
    </TelaAutenticacao>
  );
}
