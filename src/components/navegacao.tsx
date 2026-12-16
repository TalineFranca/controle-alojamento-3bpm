"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITENS = [
  {
    href: "/",
    rotulo: "Painel",
    icone: "M3 12l9-8 9 8M5 10v10h5v-6h4v6h5V10",
  },
  {
    href: "/policiais",
    rotulo: "Policiais",
    icone: "M16 19v-1a4 4 0 00-4-4H6a4 4 0 00-4 4v1M9 10a3 3 0 100-6 3 3 0 000 6zM22 19v-1a4 4 0 00-3-3.87M16 4.13a3 3 0 010 5.74",
  },
  {
    href: "/historico",
    rotulo: "Histórico",
    icone: "M12 7v5l3 3M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    href: "/usuarios",
    rotulo: "Usuários",
    icone: "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6l8-3zM12 11a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM7.5 16.5a5 5 0 019 0",
  },
] as const;

function estaAtivo(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname.startsWith(href);
}

function Icone({ caminho }: { caminho: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={caminho} />
    </svg>
  );
}

export function NavegacaoSuperior() {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-1 sm:flex" aria-label="Navegação principal">
      {ITENS.map((item) => {
        const ativo = estaAtivo(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={ativo ? "page" : undefined}
            className={`flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors ${
              ativo ? "bg-white/15 text-white" : "text-slate-300 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icone caminho={item.icone} />
            {item.rotulo}
          </Link>
        );
      })}
    </nav>
  );
}

export function NavegacaoInferior() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white pb-[env(safe-area-inset-bottom)] sm:hidden"
      aria-label="Navegação principal"
    >
      <div className="grid grid-cols-4">
        {ITENS.map((item) => {
          const ativo = estaAtivo(pathname, item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={ativo ? "page" : undefined}
              className={`flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium ${
                ativo ? "text-slate-900" : "text-slate-500"
              }`}
            >
              <Icone caminho={item.icone} />
              {item.rotulo}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
