import type { Metadata } from "next";
import { TelaAutenticacao } from "@/components/tela-autenticacao";
import { ConfirmarAcesso } from "./confirmar-acesso";

export const metadata: Metadata = {
  title: "Confirmando acesso | Controle de Alojamento - 3º BPM",
};

export default function ConfirmarPage() {
  return (
    <TelaAutenticacao subtitulo="Controle de Alojamento">
      <ConfirmarAcesso />
    </TelaAutenticacao>
  );
}
