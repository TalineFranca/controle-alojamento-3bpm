import { CabecalhoPagina } from "@/components/cabecalho-pagina";
import { CORES_ALOJAMENTO, CORES_PREVISAO } from "@/components/cores";
import { ListaPaginada } from "@/components/lista-paginada";
import { buscarEstadiasAbertas, buscarPoliciaisAtivos, type EstadiaAberta } from "@/lib/consultas";
import { formatarDataHora, formatarDuracao, hojeParaInput } from "@/lib/datas";
import { situacaoPrevisao, type SituacaoPrevisao } from "@/lib/previsao";
import { ALOJAMENTOS, NOME_ALOJAMENTO, NOME_CURTO_ALOJAMENTO, type Alojamento } from "@/lib/tipos";
import { AlterarPrevisao } from "./_painel/alterar-previsao";
import { RegistrarEntrada } from "./_painel/registrar-entrada";
import { RegistrarSaida } from "./_painel/registrar-saida";

type EstadiaComSituacao = EstadiaAberta & { situacao: SituacaoPrevisao };

function rotuloPessoas(total: number) {
  return total === 1 ? "pessoa presente" : "pessoas presentes";
}

function resumoAlertas(estadias: EstadiaComSituacao[]) {
  const atrasadas = estadias.filter((e) => e.situacao.nivel === "atrasada").length;
  const hoje = estadias.filter((e) => e.situacao.nivel === "hoje").length;
  const alertas: { texto: string; classe: string }[] = [];
  if (atrasadas > 0) {
    alertas.push({
      texto: atrasadas === 1 ? "1 atrasada" : `${atrasadas} atrasadas`,
      classe: CORES_PREVISAO.atrasada.selo,
    });
  }
  if (hoje > 0) {
    alertas.push({
      texto: hoje === 1 ? "1 sai hoje" : `${hoje} saem hoje`,
      classe: CORES_PREVISAO.hoje.selo,
    });
  }
  return alertas;
}

export default async function PainelPage() {
  const [estadias, ativos] = await Promise.all([
    buscarEstadiasAbertas(),
    buscarPoliciaisAtivos(),
  ]);

  const hoje = hojeParaInput();
  const comSituacao: EstadiaComSituacao[] = estadias
    .map((estadia) => ({
      ...estadia,
      situacao: situacaoPrevisao(estadia.previsao_saida, hoje),
    }))
    .sort((a, b) =>
      (a.previsao_saida ?? "9999-12-31").localeCompare(b.previsao_saida ?? "9999-12-31"),
    );

  const presentesIds = new Set(estadias.map((estadia) => estadia.policial.id));
  const disponiveis = ativos.filter((policial) => !presentesIds.has(policial.id));

  const porAlojamento = Object.fromEntries(
    ALOJAMENTOS.map((alojamento) => [
      alojamento,
      comSituacao.filter((estadia) => estadia.alojamento === alojamento),
    ]),
  ) as Record<Alojamento, EstadiaComSituacao[]>;

  return (
    <>
      <CabecalhoPagina
        titulo="Painel"
        descricao={`Situação em ${formatarDataHora(new Date().toISOString())} · ${estadias.length} no total`}
        acoes={<RegistrarEntrada policiais={disponiveis} />}
      />

      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {ALOJAMENTOS.map((alojamento) => {
          const total = porAlojamento[alojamento].length;
          const alertas = resumoAlertas(porAlojamento[alojamento]);
          return (
            <a
              key={alojamento}
              href={`#${alojamento.toLowerCase()}`}
              className={`rounded-2xl border p-3 transition-colors sm:p-5 ${CORES_ALOJAMENTO[alojamento].card}`}
            >
              <p className="text-xs font-medium uppercase tracking-wide text-slate-600 sm:text-sm">
                <span className="sm:hidden">{NOME_CURTO_ALOJAMENTO[alojamento]}</span>
                <span className="hidden sm:inline">{NOME_ALOJAMENTO[alojamento]}</span>
              </p>
              <p className={`mt-2 text-3xl font-bold tabular-nums sm:text-5xl ${CORES_ALOJAMENTO[alojamento].numero}`}>
                {total}
              </p>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">{rotuloPessoas(total)}</p>
              {alertas.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {alertas.map((alerta) => (
                    <span
                      key={alerta.texto}
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${alerta.classe}`}
                    >
                      {alerta.texto}
                    </span>
                  ))}
                </div>
              )}
            </a>
          );
        })}
      </div>

      <div className="mt-8 flex flex-col gap-8">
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
              <span className={`h-3 w-3 rounded-full ${CORES_ALOJAMENTO[alojamento].ponto}`} aria-hidden="true" />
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
              <ListaPaginada
                className="flex flex-col gap-2"
                itens={porAlojamento[alojamento].map((estadia) => (
                  <li
                    key={estadia.id}
                    className={`flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between ${CORES_PREVISAO[estadia.situacao.nivel].borda}`}
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">
                        {estadia.policial.identificacao}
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
                      <p className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                        <span
                          className={`rounded-full px-2 py-0.5 font-semibold ${CORES_PREVISAO[estadia.situacao.nivel].selo}`}
                        >
                          {estadia.situacao.texto}
                        </span>
                        {estadia.situacao.data && (
                          <span className="text-slate-500">
                            Previsão: {estadia.situacao.data}
                          </span>
                        )}
                      </p>
                      {estadia.observacao && (
                        <p className="mt-1 break-words text-xs italic text-slate-500">
                          {estadia.observacao}
                        </p>
                      )}
                    </div>
                    <div className="grid shrink-0 grid-cols-2 gap-2 sm:flex sm:flex-col">
                      <RegistrarSaida estadia={estadia} />
                      <AlterarPrevisao estadia={estadia} />
                    </div>
                  </li>
                ))}
              />
            )}
          </section>
        ))}
      </div>
    </>
  );
}
