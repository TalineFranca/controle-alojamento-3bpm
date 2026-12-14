export type Sexo = "F" | "M";

export type Alojamento = "FEMININO" | "MASCULINO";

export type Policial = {
  id: string;
  nome_completo: string;
  nome_guerra: string;
  posto_graduacao: string;
  matricula: string;
  sexo: Sexo;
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

export const ALOJAMENTOS: Alojamento[] = ["FEMININO", "MASCULINO"];

export const ALOJAMENTO_POR_SEXO: Record<Sexo, Alojamento> = {
  F: "FEMININO",
  M: "MASCULINO",
};

export const NOME_ALOJAMENTO: Record<Alojamento, string> = {
  FEMININO: "Feminino",
  MASCULINO: "Masculino",
};

export const NOME_SEXO: Record<Sexo, string> = {
  F: "Feminino",
  M: "Masculino",
};

export const POSTOS_GRADUACOES = [
  "Cel",
  "Ten Cel",
  "Maj",
  "Cap",
  "1º Ten",
  "2º Ten",
  "Asp Of",
  "Cad",
  "ST",
  "1º Sgt",
  "2º Sgt",
  "3º Sgt",
  "Cb",
  "Sd",
  "Al Sd",
];

export function nomeUsuario(usuario: Usuario | undefined | null) {
  if (!usuario) {
    return "Usuário removido";
  }
  return usuario.nome || usuario.email;
}
