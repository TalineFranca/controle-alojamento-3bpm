import type { Metadata } from "next";
import Link from "next/link";
import { caminhoSeguro } from "@/lib/caminho-seguro";
import { TelaAutenticacao } from "@/components/tela-autenticacao";
import { LoginForm } from "./login-form";
import { EncaminharLinkDeAcesso } from "./encaminhar-link-de-acesso";

export const metadata: Metadata = {
  title: "Entrar | Controle de Alojamento - 3º BPM",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;

  return (
    <TelaAutenticacao
      subtitulo="Controle de Alojamento"
      rodape="Acesso restrito. Solicite seu usuário ao responsável pelo sistema."
    >
      <EncaminharLinkDeAcesso />
      <LoginForm next={caminhoSeguro(next)} />
      <p className="mt-4 text-center text-sm">
        <Link href="/recuperar-senha" className="font-medium text-slate-700 underline underline-offset-2">
          Esqueci minha senha
        </Link>
      </p>
    </TelaAutenticacao>
  );
}
