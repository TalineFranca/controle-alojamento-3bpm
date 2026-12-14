"use client";

import { useEffect } from "react";
import { classeBotaoPrimario } from "@/components/estilos";

export default function Erro({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-red-200 bg-white px-6 py-10 text-center">
      <h1 className="text-lg font-semibold text-slate-900">Não foi possível carregar os dados</h1>
      <p className="max-w-md text-sm text-slate-600">
        Verifique sua conexão com a internet e tente novamente. Se o problema continuar, avise o
        responsável pelo sistema.
      </p>
      <button type="button" onClick={() => retry()} className={classeBotaoPrimario}>
        Tentar novamente
      </button>
    </div>
  );
}
