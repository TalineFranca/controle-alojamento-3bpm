export function traduzirErroAuth(codigo: string | undefined | null, mensagem?: string) {
  switch (codigo) {
    case "invalid_credentials":
      return "E-mail ou senha incorretos.";
    case "email_not_confirmed":
      return "Este e-mail ainda não foi confirmado.";
    case "user_banned":
      return "Seu acesso está bloqueado. Fale com o responsável pelo sistema.";
    case "over_request_rate_limit":
      return "Muitas tentativas. Aguarde alguns minutos e tente novamente.";
    case "over_email_send_rate_limit":
      return "Limite de envio de e-mails atingido. Aguarde e tente novamente mais tarde.";
    case "email_exists":
    case "user_already_exists":
      return "Já existe um usuário com este e-mail.";
    case "otp_expired":
      return "Este link expirou ou já foi usado. Peça um novo.";
    case "weak_password":
      return "Senha fraca. Use pelo menos 8 caracteres, misturando letras e números.";
    case "same_password":
      return "A nova senha precisa ser diferente da atual.";
    case "session_not_found":
    case "session_expired":
      return "Sua sessão expirou. Entre novamente.";
    case "email_address_invalid":
      return "Este e-mail não é válido.";
    case "email_address_not_authorized":
      return "O Supabase não está autorizado a enviar e-mail para este endereço. Configure o SMTP no Supabase.";
    case "unexpected_failure":
      if (mensagem?.toLowerCase().includes("email")) {
        return "Não foi possível enviar o e-mail. Verifique a configuração de SMTP no Supabase.";
      }
      return "Ocorreu um erro inesperado. Tente novamente.";
    default:
      if (mensagem?.toLowerCase().includes("sending") && mensagem.toLowerCase().includes("email")) {
        return "Não foi possível enviar o e-mail. Verifique a configuração de SMTP no Supabase.";
      }
      return "Não foi possível concluir a operação. Tente novamente.";
  }
}
