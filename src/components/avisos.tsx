"use client";

import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

type Aviso = { id: number; texto: string; tipo: "sucesso" | "erro" };

const AvisosContexto = createContext<(texto: string, tipo?: Aviso["tipo"]) => void>(() => {});

export function useAvisar() {
  return useContext(AvisosContexto);
}

export function AvisosProvider({ children }: { children: ReactNode }) {
  const [avisos, setAvisos] = useState<Aviso[]>([]);

  const avisar = useCallback((texto: string, tipo: Aviso["tipo"] = "sucesso") => {
    const id = Date.now() + Math.random();
    setAvisos((atuais) => [...atuais, { id, texto, tipo }]);
    setTimeout(() => {
      setAvisos((atuais) => atuais.filter((aviso) => aviso.id !== id));
    }, 4500);
  }, []);

  return (
    <AvisosContexto.Provider value={avisar}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-20 z-50 flex flex-col items-center gap-2 px-4 sm:bottom-6"
      >
        {avisos.map((aviso) => (
          <div
            key={aviso.id}
            role="status"
            className={`pointer-events-auto w-full max-w-sm rounded-xl px-4 py-3 text-sm font-medium text-white shadow-lg ${
              aviso.tipo === "sucesso" ? "bg-emerald-600" : "bg-red-600"
            }`}
          >
            {aviso.texto}
          </div>
        ))}
      </div>
    </AvisosContexto.Provider>
  );
}
