import type { Metadata } from "next";
import Link from "next/link";
import { TelaAutenticacao } from "@/components/tela-autenticacao";
import { FormularioRecuperacao } from "./formulario-recuperacao";

export const metadata: Metadata = {
  title: "Recuperar senha | Controle de Alojamento - 3º BPM",
};

export default function RecuperarSenhaPage() {
  return (
    <TelaAutenticacao
      subtitulo="Recuperar senha"
      rodape={
        <Link href="/login" className="underline underline-offset-2">
          Voltar para o login
        </Link>
      }
    >
      <FormularioRecuperacao />
    </TelaAutenticacao>
  );
}
