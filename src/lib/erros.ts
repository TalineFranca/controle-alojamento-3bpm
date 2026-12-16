type ErroBanco = {
  code?: string;
  message?: string;
};

export function traduzirErro(erro: ErroBanco | null | undefined) {
  if (!erro) {
    return "Ocorreu um erro inesperado. Tente novamente.";
  }

  const mensagem = erro.message ?? "";

  if (erro.code === "23505") {
    if (mensagem.includes("policiais_identificacao_unica")) {
      return "Já existe um policial cadastrado com esta identificação.";
    }
    if (mensagem.includes("estadias_uma_aberta_por_policial")) {
      return "Este policial já está no alojamento. Registre a saída antes de uma nova entrada.";
    }
    return "Este registro já existe.";
  }

  if (erro.code === "23514") {
    if (mensagem.includes("estadias_saida_apos_entrada")) {
      return "A saída não pode ser anterior à entrada.";
    }
    if (mensagem.includes("policiais_circulo_masculino")) {
      return "Informe se o policial é praça ou oficial.";
    }
    return "Algum dado informado é inválido.";
  }

  if (erro.code === "P0001" && mensagem) {
    return mensagem;
  }

  if (erro.code === "42501") {
    return "Você não tem permissão para esta operação. Entre novamente no sistema.";
  }

  return "Não foi possível concluir a operação. Tente novamente.";
}
