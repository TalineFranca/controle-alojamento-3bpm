export type Sexo = "F" | "M";

export type Circulo = "PRACA" | "OFICIAL";

export type Alojamento = "FEMININO" | "MASCULINO_PRACAS" | "MASCULINO_OFICIAIS";

export type Policial = {
  id: string;
  identificacao: string;
  sexo: Sexo;
  circulo: Circulo | null;
  telefone: string | null;
  ativo: boolean;
  created_at: string;
};

export type Estadia = {
  id: string;
  policial_id: string;
  alojamento: Alojamento;
  leito: string | null;
  data_entrada: string;
  data_saida: string | null;
  previsao_saida: string | null;
  observacao: string | null;
  registrado_por: string;
  saida_registrada_por: string | null;
  created_at: string;
};

export type Usuario = {
  id: string;
  email: string;
  nome: string | null;
};

export type ResultadoAcao =
  | { ok: true; mensagem?: string }
  | { ok: false; erro: string };

export const ALOJAMENTOS: Alojamento[] = ["FEMININO", "MASCULINO_PRACAS", "MASCULINO_OFICIAIS"];

export const NOME_ALOJAMENTO: Record<Alojamento, string> = {
  FEMININO: "Feminino",
  MASCULINO_PRACAS: "Masculino Praças",
  MASCULINO_OFICIAIS: "Masculino Oficiais",
};

export const NOME_CURTO_ALOJAMENTO: Record<Alojamento, string> = {
  FEMININO: "Feminino",
  MASCULINO_PRACAS: "Praças",
  MASCULINO_OFICIAIS: "Oficiais",
};

export const NOME_CIRCULO: Record<Circulo, string> = {
  PRACA: "Praça",
  OFICIAL: "Oficial",
};

export function alojamentoDoPolicial(sexo: Sexo, circulo: Circulo | null): Alojamento | null {
  if (sexo === "F") {
    return "FEMININO";
  }
  if (circulo === "OFICIAL") {
    return "MASCULINO_OFICIAIS";
  }
  if (circulo === "PRACA") {
    return "MASCULINO_PRACAS";
  }
  return null;
}

export function descreverPolicial(policial: { sexo: Sexo; circulo: Circulo | null }) {
  if (policial.sexo === "M" && policial.circulo) {
    return `${NOME_SEXO.M} · ${NOME_CIRCULO[policial.circulo]}`;
  }
  return NOME_SEXO[policial.sexo];
}

export const NOME_SEXO: Record<Sexo, string> = {
  F: "Feminino",
  M: "Masculino",
};

export function nomeUsuario(usuario: Usuario | undefined | null) {
  if (!usuario) {
    return "Usuário removido";
  }
  return usuario.nome || usuario.email;
}
