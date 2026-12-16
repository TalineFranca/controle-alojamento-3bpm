import type { ReactNode } from "react";

type TelaAutenticacaoProps = {
  subtitulo: string;
  children: ReactNode;
  rodape?: ReactNode;
};

export function TelaAutenticacao({ subtitulo, children, rodape }: TelaAutenticacaoProps) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-lg font-bold text-white">
            3º
          </div>
          <h1 className="text-2xl font-bold text-slate-900">3º BPM</h1>
          <p className="mt-1 text-sm text-slate-600">{subtitulo}</p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">{children}</div>

        {rodape && <div className="mt-6 text-center text-xs text-slate-500">{rodape}</div>}
      </div>
    </main>
  );
}
