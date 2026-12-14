import { CabecalhoPagina } from "@/components/cabecalho-pagina";
import { buscarEstadiasAbertas, buscarPoliciaisAtivos, type EstadiaAberta } from "@/lib/consultas";
import { formatarDataHora, formatarDuracao } from "@/lib/datas";
import { ALOJAMENTOS, NOME_ALOJAMENTO, type Alojamento } from "@/lib/tipos";
import { RegistrarEntrada } from "./_painel/registrar-entrada";
import { RegistrarSaida } from "./_painel/registrar-saida";

const CORES: Record<Alojamento, { card: string; numero: string; faixa: string }> = {
  FEMININO: {
    card: "border-rose-200 bg-rose-50 hover:bg-rose-100",
    numero: "text-rose-700",
    faixa: "bg-rose-500",
  },
  MASCULINO: {
    card: "border-sky-200 bg-sky-50 hover:bg-sky-100",
    numero: "text-sky-700",
    faixa: "bg-sky-500",
  },
};

function rotuloPessoas(total: number) {
  return total === 1 ? "pessoa presente" : "pessoas presentes";
}

export default async function PainelPage() {
  const [estadias, ativos] = await Promise.all([
    buscarEstadiasAbertas(),
    buscarPoliciaisAtivos(),
  ]);

  const presentesIds = new Set(estadias.map((estadia) => estadia.policial.id));
  const disponiveis = ativos.filter((policial) => !presentesIds.has(policial.id));

  const porAlojamento: Record<Alojamento, EstadiaAberta[]> = {
    FEMININO: estadias.filter((estadia) => estadia.alojamento === "FEMININO"),
    MASCULINO: estadias.filter((estadia) => estadia.alojamento === "MASCULINO"),
  };

  return (
    <>
      <CabecalhoPagina
        titulo="Painel"
        descricao={`Situação em ${formatarDataHora(new Date().toISOString())} · ${estadias.length} no total`}
        acoes={<RegistrarEntrada policiais={disponiveis} />}
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {ALOJAMENTOS.map((alojamento) => {
          const total = porAlojamento[alojamento].length;
          return (
            <a
              key={alojamento}
              href={`#${alojamento.toLowerCase()}`}
              className={`rounded-2xl border p-4 transition-colors sm:p-5 ${CORES[alojamento].card}`}
            >
              <p className="text-xs font-medium uppercase tracking-wide text-slate-600 sm:text-sm">
                Alojamento {NOME_ALOJAMENTO[alojamento]}
              </p>
              <p className={`mt-2 text-4xl font-bold tabular-nums sm:text-5xl ${CORES[alojamento].numero}`}>
                {total}
              </p>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">{rotuloPessoas(total)}</p>
            </a>
          );
        })}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-2 lg:gap-6">
        {ALOJAMENTOS.map((alojamento) => (
          <section
            key={alojamento}
            id={alojamento.toLowerCase()}
            className="scroll-mt-20"
            aria-labelledby={`titulo-${alojamento}`}
          >
            <h2
              id={`titulo-${alojamento}`}
              className="mb-3 flex items-center gap-2 text-lg font-semibold text-slate-900"
            >
              <span className={`h-3 w-3 rounded-full ${CORES[alojamento].faixa}`} aria-hidden="true" />
              Alojamento {NOME_ALOJAMENTO[alojamento]}
              <span className="text-sm font-normal text-slate-500">
                ({porAlojamento[alojamento].length})
              </span>
            </h2>

            {porAlojamento[alojamento].length === 0 ? (
              <p className="rounded-xl border border-dashed border-slate-300 bg-white px-4 py-8 text-center text-sm text-slate-500">
                Ninguém no alojamento no momento.
              </p>
            ) : (
              <ul className="flex flex-col gap-2">
                {porAlojamento[alojamento].map((estadia) => (
                  <li
                    key={estadia.id}
                    className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">
                        {estadia.policial.posto_graduacao} {estadia.policial.nome_guerra}
                      </p>
                      <p className="mt-0.5 text-sm text-slate-600">
                        {estadia.leito ? (
                          <span className="font-medium text-slate-800">Leito {estadia.leito}</span>
                        ) : (
                          <span>Sem leito informado</span>
                        )}
                        {" · "}
                        desde {formatarDataHora(estadia.data_entrada)}
                      </p>
                      <p className="text-xs text-slate-500">
                        há {formatarDuracao(estadia.data_entrada)}
                      </p>
                      {estadia.observacao && (
                        <p className="mt-1 break-words text-xs italic text-slate-500">
                          {estadia.observacao}
                        </p>
                      )}
                    </div>
                    <RegistrarSaida estadia={estadia} />
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </>
  );
}
