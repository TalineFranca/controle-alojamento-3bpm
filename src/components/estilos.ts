export const classeInput =
  "h-12 w-full rounded-lg border border-slate-300 bg-white px-3 text-base text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/20 disabled:bg-slate-100 disabled:text-slate-500";

export const classeTextarea =
  "min-h-24 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 outline-none transition focus:border-slate-900 focus:ring-2 focus:ring-slate-900/20";

const baseBotao =
  "inline-flex h-11 items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60";

export const classeBotaoPrimario = `${baseBotao} bg-slate-900 text-white hover:bg-slate-800`;

export const classeBotaoSecundario = `${baseBotao} border border-slate-300 bg-white text-slate-800 hover:bg-slate-50`;

export const classeBotaoPerigo = `${baseBotao} bg-red-600 text-white hover:bg-red-700`;

export const classeBotaoPerigoSutil = `${baseBotao} border border-red-200 bg-white text-red-700 hover:bg-red-50`;
