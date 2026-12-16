import { textoDoForm } from "@/lib/texto";
import type { Circulo, Sexo } from "@/lib/tipos";

export const MAX_IDENTIFICACAO = 150;
export const MAX_TELEFONE = 20;

export type DadosPolicial = {
  identificacao: string;
  sexo: Sexo;
  circulo: Circulo | null;
  telefone: string | null;
};

export function lerDadosPolicial(
  formData: FormData,
): { dados: DadosPolicial; erro?: undefined } | { dados?: undefined; erro: string } {
  const identificacao = textoDoForm(formData, "identificacao").replace(/\s+/g, " ");
  const telefone = textoDoForm(formData, "telefone");
  const sexo = textoDoForm(formData, "sexo");
  const circulo = textoDoForm(formData, "circulo");

  if (!identificacao) {
    return { erro: "Preencha a identificação do policial." };
  }
  if (identificacao.length > MAX_IDENTIFICACAO) {
    return { erro: `A identificação deve ter no máximo ${MAX_IDENTIFICACAO} caracteres.` };
  }
  if (telefone.length > MAX_TELEFONE) {
    return { erro: `O telefone deve ter no máximo ${MAX_TELEFONE} caracteres.` };
  }
  if (sexo !== "F" && sexo !== "M") {
    return { erro: "Selecione o sexo." };
  }
  if (sexo === "M" && circulo !== "PRACA" && circulo !== "OFICIAL") {
    return { erro: "Informe se o policial é praça ou oficial." };
  }

  return {
    dados: {
      identificacao,
      sexo,
      circulo: sexo === "M" ? (circulo as Circulo) : null,
      telefone: telefone || null,
    },
  };
}
