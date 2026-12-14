import Link from "next/link";
import { exigirUsuario } from "@/lib/auth";
import { sair } from "@/app/login/actions";
import { NavegacaoInferior, NavegacaoSuperior } from "@/components/navegacao";
import { AvisosProvider } from "@/components/avisos";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const usuario = await exigirUsuario();

  return (
    <AvisosProvider>
    <div className="flex min-h-full flex-1 flex-col">
      <header className="sticky top-0 z-30 bg-slate-900 text-white pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-4 px-4">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-xs font-bold text-slate-900">
                3º
              </span>
              <span className="text-sm font-semibold leading-tight">
                3º BPM
                <span className="block text-xs font-normal text-slate-300">Alojamento</span>
              </span>
            </Link>
            <NavegacaoSuperior />
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden max-w-48 truncate text-xs text-slate-300 md:inline">
              {usuario.email}
            </span>
            <form action={sair}>
              <button
                type="submit"
                className="h-9 rounded-lg border border-white/20 px-3 text-sm font-medium text-white hover:bg-white/10"
              >
                Sair
              </button>
            </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-6 pb-28 sm:pb-10">{children}</main>

      <NavegacaoInferior />
    </div>
    </AvisosProvider>
  );
}
