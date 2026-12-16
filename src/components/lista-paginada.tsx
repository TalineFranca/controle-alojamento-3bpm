"use client";

import { useRef, useState, type ReactNode } from "react";
import { classeBotaoSecundario } from "@/components/estilos";

type ListaPaginadaProps = {
  itens: ReactNode[];
  porPagina?: number;
  className?: string;
};

export function ListaPaginada({ itens, porPagina = 10, className }: ListaPaginadaProps) {
  const [paginaEscolhida, setPagina] = useState(1);
  const ancora = useRef<HTMLDivElement>(null);

  const totalPaginas = Math.max(1, Math.ceil(itens.length / porPagina));
  const pagina = Math.min(paginaEscolhida, totalPaginas);
  const inicio = (pagina - 1) * porPagina;
  const visiveis = itens.slice(inicio, inicio + porPagina);

  function irPara(novaPagina: number) {
    setPagina(novaPagina);
    const topo = ancora.current?.getBoundingClientRect().top ?? 0;
    if (topo < 0) {
      ancora.current?.scrollIntoView({ block: "start" });
    }
  }

  return (
    <div ref={ancora} className="scroll-mt-20">
      <ul className={className}>{visiveis}</ul>
      {totalPaginas > 1 && (
        <nav className="mt-3 flex items-center justify-between gap-3" aria-label="Paginação">
          <button
            type="button"
            onClick={() => irPara(pagina - 1)}
            disabled={pagina === 1}
            className={`${classeBotaoSecundario} h-10`}
          >
            Anterior
          </button>
          <span className="text-center text-sm text-slate-600">
            {inicio + 1}–{inicio + visiveis.length} de {itens.length}
            <span className="block text-xs text-slate-500">
              Página {pagina} de {totalPaginas}
            </span>
          </span>
          <button
            type="button"
            onClick={() => irPara(pagina + 1)}
            disabled={pagina === totalPaginas}
            className={`${classeBotaoSecundario} h-10`}
          >
            Próxima
          </button>
        </nav>
      )}
    </div>
  );
}
