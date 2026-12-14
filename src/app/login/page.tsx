import type { Metadata } from "next";
import { caminhoSeguro } from "@/lib/caminho-seguro";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Entrar | Controle de Alojamento - 3º BPM",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { next } = await searchParams;

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-lg font-bold text-white">
            3º
          </div>
          <h1 className="text-2xl font-bold text-slate-900">3º BPM</h1>
          <p className="mt-1 text-sm text-slate-600">Controle de Alojamento</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <LoginForm next={caminhoSeguro(next)} />
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          Acesso restrito. Solicite seu usuário ao responsável pelo sistema.
        </p>
      </div>
    </main>
  );
}
