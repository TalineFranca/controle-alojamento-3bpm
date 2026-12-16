import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { CabecalhoPagina } from "@/components/cabecalho-pagina";
import { CORES_ALOJAMENTO } from "@/components/cores";
import { Campo } from "@/components/campo";
import { classeBotaoPrimario, classeBotaoSecundario, classeInput } from "@/components/estilos";
import {
  buscarHistorico,
  buscarPoliciais,
  buscarUsuarios,
  ITENS_POR_PAGINA,
  type FiltrosHistorico,
} from "@/lib/consultas";
import { formatarDataHora, formatarDia, formatarDuracao, hojeParaInput } from "@/lib/datas";
import {
  ALOJAMENTOS,
  NOME_ALOJAMENTO,
  nomeUsuario,
  type Alojamento,
  type Usuario,
} from "@/lib/tipos";

export const metadata: Metadata = {
  title: "Histórico | Controle de Alojamento - 3º BPM",
};

const PADRAO_UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const PADRAO_DATA = /^\d{4}-\d{2}-\d{2}$/;

type Parametros = Record<string, string | string[] | undefined>;

function primeiro(valor: string | string[] | undefined) {
  return Array.isArray(valor) ? valor[0] : valor;
}

function lerFiltros(parametros: Parametros): FiltrosHistorico & { periodoInvertido: boolean } {
  const alojamento = primeiro(parametros.alojamento);
  const policial = primeiro(parametros.policial);
  let de = primeiro(parametros.de);
  let ate = primeiro(parametros.ate);
  const pagina = Number.parseInt(primeiro(parametros.pagina) ?? "1", 10);

  de = de && PADRAO_DATA.test(de) ? de : undefined;
  ate = ate && PADRAO_DATA.test(ate) ? ate : undefined;

  const periodoInvertido = Boolean(de && ate && de > ate);
  if (de && ate && periodoInvertido) {
    [de, ate] = [ate, de];
  }

  return {
    alojamento: ALOJAMENTOS.includes(alojamento as Alojamento) ? (alojamento as Alojamento) : null,
    policialId: policial && PADRAO_UUID.test(policial) ? policial : null,
    de: de ?? null,
    ate: ate ?? null,
    pagina: Number.isFinite(pagina) && pagina > 0 ? pagina : 1,
    periodoInvertido,
  };
}

function urlDaPagina(filtros: FiltrosHistorico, pagina: number) {
  const parametros = new URLSearchParams();
  if (filtros.alojamento) parametros.set("alojamento", filtros.alojamento);
  if (filtros.policialId) parametros.set("policial", filtros.policialId);
  if (filtros.de) parametros.set("de", filtros.de);
  if (filtros.ate) parametros.set("ate", filtros.ate);
  if (pagina > 1) parametros.set("pagina", String(pagina));
  const texto = parametros.toString();
  return texto ? `/historico?${texto}` : "/historico";
}

export default async function HistoricoPage({ searchParams }: PageProps<"/historico">) {
  const filtros = lerFiltros(await searchParams);

  const [{ estadias, total }, policiais, usuarios] = await Promise.all([
    buscarHistorico(filtros),
    buscarPoliciais(),
    buscarUsuarios(),
  ]);

  const totalPaginas = Math.max(1, Math.ceil(total / ITENS_POR_PAGINA));
  const temFiltro = Boolean(filtros.alojamento || filtros.policialId || filtros.de || filtros.ate);
  const hoje = hojeParaInput();

  return (
    <>
      <CabecalhoPagina
        titulo="Histórico"
        descricao="Todas as entradas e saídas dos alojamentos."
      />

      <Form
        action="/historico"
        className="mb-6 grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 bg-white p-4 lg:grid-cols-[1fr_2fr_1fr_1fr_auto] lg:items-end"
      >
        <div className="col-span-2 lg:col-span-1">
          <Campo rotulo="Alojamento" htmlFor="filtro-alojamento">
            <select
              id="filtro-alojamento"
              name="alojamento"
              defaultValue={filtros.alojamento ?? ""}
              className={classeInput}
            >
              <option value="">Todos</option>
              {ALOJAMENTOS.map((alojamento) => (
                <option key={alojamento} value={alojamento}>
                  {NOME_ALOJAMENTO[alojamento]}
                </option>
              ))}
            </select>
          </Campo>
        </div>

        <div className="col-span-2 lg:col-span-1">
          <Campo rotulo="Policial" htmlFor="filtro-policial">
            <select
              id="filtro-policial"
              name="policial"
              defaultValue={filtros.policialId ?? ""}
              className={classeInput}
            >
              <option value="">Todos</option>
              {policiais.map((policial) => (
                <option key={policial.id} value={policial.id}>
                  {policial.identificacao}
                  {policial.ativo ? "" : " (desativado)"}
                </option>
              ))}
            </select>
          </Campo>
        </div>

        <Campo rotulo="De" htmlFor="filtro-de">
          <input
            id="filtro-de"
            name="de"
            type="date"
            max={hoje}
            defaultValue={filtros.de ?? ""}
            className={classeInput}
          />
        </Campo>

        <Campo rotulo="Até" htmlFor="filtro-ate">
          <input
            id="filtro-ate"
            name="ate"
            type="date"
            max={hoje}
            defaultValue={filtros.ate ?? ""}
            className={classeInput}
          />
        </Campo>

        <div className="col-span-2 grid grid-cols-2 gap-2 lg:col-span-1 lg:flex">
          <button type="submit" className={classeBotaoPrimario}>
            Filtrar
          </button>
          {temFiltro && (
            <Link href="/historico" className={classeBotaoSecundario}>
              Limpar
            </Link>
          )}
        </div>
      </Form>

      {filtros.periodoInvertido && (
        <p className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800">
          A data inicial era posterior à final. As datas foram invertidas.
        </p>
      )}

      <p className="mb-3 text-sm text-slate-600">
        {total === 0
          ? "Nenhum registro encontrado."
          : `${total} ${total === 1 ? "registro encontrado" : "registros encontrados"}${
              filtros.de || filtros.ate ? " com entrada ou saída no período" : ""
            }.`}
      </p>

      {estadias.length > 0 && (
        <ul className="flex flex-col gap-2">
          {estadias.map((estadia) => (
            <li key={estadia.id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">
                    {estadia.policial.identificacao}
                    {!estadia.policial.ativo && (
                      <span className="ml-2 rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700">
                        Desativado
                      </span>
                    )}
                  </p>
                  {estadia.leito && (
                    <p className="text-xs text-slate-500">Leito {estadia.leito}</p>
                  )}
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-medium ${CORES_ALOJAMENTO[estadia.alojamento].selo}`}
                >
                  Alojamento {NOME_ALOJAMENTO[estadia.alojamento]}
                </span>
              </div>

              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                <Movimento
                  rotulo="Entrada"
                  cor="text-emerald-700"
                  data={estadia.data_entrada}
                  registradoPor={usuarios.get(estadia.registrado_por)}
                />
                {estadia.data_saida ? (
                  <Movimento
                    rotulo="Saída"
                    cor="text-red-700"
                    data={estadia.data_saida}
                    registradoPor={
                      estadia.saida_registrada_por
                        ? usuarios.get(estadia.saida_registrada_por)
                        : undefined
                    }
                  />
                ) : (
                  <div className="rounded-lg bg-amber-50 px-3 py-2">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-amber-700">
                      Saída
                    </dt>
                    <dd className="text-amber-800">Ainda no alojamento</dd>
                    {estadia.previsao_saida && (
                      <dd className="text-xs text-amber-700">
                        Previsão: {formatarDia(estadia.previsao_saida)}
                      </dd>
                    )}
                  </div>
                )}
              </dl>

              <p className="mt-2 text-xs text-slate-500">
                Permanência: {formatarDuracao(estadia.data_entrada, estadia.data_saida)}
                {!estadia.data_saida && " até agora"}
                {estadia.data_saida && estadia.previsao_saida && (
                  <> · Previsão era {formatarDia(estadia.previsao_saida)}</>
                )}
              </p>
              {estadia.observacao && (
                <p className="mt-1 break-words text-xs italic text-slate-500">
                  Obs.: {estadia.observacao}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      {totalPaginas > 1 && (
        <nav className="mt-6 flex items-center justify-between gap-3" aria-label="Paginação">
          {filtros.pagina > 1 ? (
            <Link href={urlDaPagina(filtros, filtros.pagina - 1)} className={classeBotaoSecundario}>
              Anterior
            </Link>
          ) : (
            <span />
          )}
          <span className="text-sm text-slate-600">
            Página {Math.min(filtros.pagina, totalPaginas)} de {totalPaginas}
          </span>
          {filtros.pagina < totalPaginas ? (
            <Link href={urlDaPagina(filtros, filtros.pagina + 1)} className={classeBotaoSecundario}>
              Próxima
            </Link>
          ) : (
            <span />
          )}
        </nav>
      )}
    </>
  );
}

function Movimento({
  rotulo,
  cor,
  data,
  registradoPor,
}: {
  rotulo: string;
  cor: string;
  data: string;
  registradoPor: Usuario | undefined;
}) {
  return (
    <div className="rounded-lg bg-slate-50 px-3 py-2">
      <dt className={`text-xs font-semibold uppercase tracking-wide ${cor}`}>{rotulo}</dt>
      <dd className="text-slate-900">{formatarDataHora(data)}</dd>
      <dd className="text-xs text-slate-500">Registrada por {nomeUsuario(registradoPor)}</dd>
    </div>
  );
}
