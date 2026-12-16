import type { Alojamento, Circulo, Sexo } from "@/lib/tipos";
import type { NivelPrevisao } from "@/lib/previsao";

type CoresAlojamento = {
  card: string;
  numero: string;
  ponto: string;
  selo: string;
  opcao: string;
};

export const CORES_ALOJAMENTO: Record<Alojamento, CoresAlojamento> = {
  FEMININO: {
    card: "border-emerald-200 bg-emerald-50 hover:bg-emerald-100",
    numero: "text-emerald-700",
    ponto: "bg-emerald-500",
    selo: "bg-emerald-100 text-emerald-800",
    opcao: "border-emerald-400 bg-emerald-50 text-emerald-800",
  },
  MASCULINO_PRACAS: {
    card: "border-sky-200 bg-sky-50 hover:bg-sky-100",
    numero: "text-sky-700",
    ponto: "bg-sky-500",
    selo: "bg-sky-100 text-sky-800",
    opcao: "border-sky-400 bg-sky-50 text-sky-800",
  },
  MASCULINO_OFICIAIS: {
    card: "border-violet-200 bg-violet-50 hover:bg-violet-100",
    numero: "text-violet-700",
    ponto: "bg-violet-500",
    selo: "bg-violet-100 text-violet-800",
    opcao: "border-violet-400 bg-violet-50 text-violet-800",
  },
};

export const CORES_SEXO: Record<Sexo, CoresAlojamento> = {
  F: CORES_ALOJAMENTO.FEMININO,
  M: CORES_ALOJAMENTO.MASCULINO_PRACAS,
};

export const CORES_CIRCULO: Record<Circulo, CoresAlojamento> = {
  PRACA: CORES_ALOJAMENTO.MASCULINO_PRACAS,
  OFICIAL: CORES_ALOJAMENTO.MASCULINO_OFICIAIS,
};

export const CORES_PREVISAO: Record<NivelPrevisao, { selo: string; borda: string }> = {
  atrasada: { selo: "bg-red-100 text-red-800 ring-1 ring-red-200", borda: "border-l-4 border-l-red-500" },
  hoje: { selo: "bg-amber-100 text-amber-900 ring-1 ring-amber-300", borda: "border-l-4 border-l-amber-500" },
  amanha: { selo: "bg-yellow-50 text-yellow-800 ring-1 ring-yellow-200", borda: "border-l-4 border-l-yellow-400" },
  no_prazo: { selo: "bg-slate-100 text-slate-700", borda: "" },
  sem_previsao: { selo: "bg-slate-100 text-slate-500", borda: "" },
};
