export const FUSO_HORARIO = "America/Sao_Paulo";

const formatoDataHora = new Intl.DateTimeFormat("pt-BR", {
  timeZone: FUSO_HORARIO,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

const formatoData = new Intl.DateTimeFormat("pt-BR", {
  timeZone: FUSO_HORARIO,
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

const partesLocais = new Intl.DateTimeFormat("en-CA", {
  timeZone: FUSO_HORARIO,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const formatoOffset = new Intl.DateTimeFormat("en-US", {
  timeZone: FUSO_HORARIO,
  timeZoneName: "longOffset",
});

export function formatarDataHora(iso: string) {
  return formatoDataHora.format(new Date(iso)).replace(",", " às");
}

export function formatarData(iso: string) {
  return formatoData.format(new Date(iso));
}

export function formatarDuracao(inicioIso: string, fimIso?: string | null) {
  const inicio = new Date(inicioIso).getTime();
  const fim = fimIso ? new Date(fimIso).getTime() : Date.now();
  const minutos = Math.max(0, Math.floor((fim - inicio) / 60000));

  if (minutos < 60) {
    return `${minutos} min`;
  }

  const horas = Math.floor(minutos / 60);
  if (horas < 24) {
    const resto = minutos % 60;
    return resto ? `${horas} h ${resto} min` : `${horas} h`;
  }

  const dias = Math.floor(horas / 24);
  const horasRestantes = horas % 24;
  const rotuloDias = dias === 1 ? "1 dia" : `${dias} dias`;
  return horasRestantes ? `${rotuloDias} e ${horasRestantes} h` : rotuloDias;
}

function partes(data: Date) {
  const valores = Object.fromEntries(
    partesLocais.formatToParts(data).map((parte) => [parte.type, parte.value]),
  );
  return valores as Record<"year" | "month" | "day" | "hour" | "minute", string>;
}

function offsetDoFuso(data: Date) {
  const nome = formatoOffset
    .formatToParts(data)
    .find((parte) => parte.type === "timeZoneName")?.value;
  const offset = nome?.replace("GMT", "") ?? "";
  return offset === "" ? "+00:00" : offset;
}

export function agoraParaInput() {
  const p = partes(new Date());
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

export function hojeParaInput() {
  const p = partes(new Date());
  return `${p.year}-${p.month}-${p.day}`;
}

export function dataParaInput(iso: string) {
  const p = partes(new Date(iso));
  return `${p.year}-${p.month}-${p.day}`;
}

export function inputParaIso(valor: string) {
  const correspondencia = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(valor);
  if (!correspondencia) {
    return null;
  }
  const [, ano, mes, dia, hora = "00", minuto = "00"] = correspondencia;
  const aproximada = new Date(`${ano}-${mes}-${dia}T${hora}:${minuto}:00Z`);
  if (Number.isNaN(aproximada.getTime())) {
    return null;
  }
  const iso = `${ano}-${mes}-${dia}T${hora}:${minuto}:00${offsetDoFuso(aproximada)}`;
  const data = new Date(iso);
  return Number.isNaN(data.getTime()) ? null : data.toISOString();
}

export function inicioDoDiaIso(dia: string) {
  return inputParaIso(dia);
}

export function fimDoDiaIso(dia: string) {
  const inicio = inputParaIso(dia);
  if (!inicio) {
    return null;
  }
  return new Date(new Date(inicio).getTime() + 24 * 60 * 60 * 1000).toISOString();
}

const PADRAO_DIA = /^(\d{4})-(\d{2})-(\d{2})$/;

function diaParaUtc(dia: string) {
  const correspondencia = PADRAO_DIA.exec(dia);
  if (!correspondencia) {
    return null;
  }
  const [, ano, mes, numero] = correspondencia.map(Number);
  const data = new Date(Date.UTC(ano, mes - 1, numero));
  if (
    data.getUTCFullYear() !== ano ||
    data.getUTCMonth() !== mes - 1 ||
    data.getUTCDate() !== numero
  ) {
    return null;
  }
  return data.getTime();
}

export function diaValido(dia: string) {
  return diaParaUtc(dia) !== null;
}

export function somarDias(dia: string, dias: number) {
  const base = diaParaUtc(dia);
  if (base === null) {
    return dia;
  }
  return new Date(base + dias * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export function diasEntre(de: string, ate: string) {
  const inicio = diaParaUtc(de);
  const fim = diaParaUtc(ate);
  if (inicio === null || fim === null) {
    return null;
  }
  return Math.round((fim - inicio) / (24 * 60 * 60 * 1000));
}

export function formatarDia(dia: string) {
  const correspondencia = PADRAO_DIA.exec(dia);
  if (!correspondencia) {
    return dia;
  }
  const [, ano, mes, numero] = correspondencia;
  return `${numero}/${mes}/${ano}`;
}
