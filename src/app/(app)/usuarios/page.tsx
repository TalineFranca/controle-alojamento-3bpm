import type { Metadata } from "next";
import { CabecalhoPagina } from "@/components/cabecalho-pagina";
import { exigirUsuario } from "@/lib/auth";
import { adminConfigurado } from "@/lib/supabase/admin";
import { buscarUsuariosDoSistema } from "@/lib/consultas";
import { ListaUsuarios } from "./lista-usuarios";

export const metadata: Metadata = {
  title: "Usuários | Controle de Alojamento - 3º BPM",
};

export default async function UsuariosPage() {
  const atual = await exigirUsuario();

  if (!adminConfigurado()) {
    return (
      <>
        <CabecalhoPagina titulo="Usuários" />
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
          <p className="font-semibold">Gerenciamento de usuários não configurado</p>
          <p className="mt-1">
            Falta a variável <code className="rounded bg-amber-100 px-1">SUPABASE_SECRET_KEY</code>{" "}
            no servidor. Peça ao responsável técnico para configurá-la.
          </p>
        </div>
      </>
    );
  }

  const usuarios = await buscarUsuariosDoSistema();

  return (
    <>
      <CabecalhoPagina
        titulo="Usuários"
        descricao="Quem pode entrar no sistema. Todos os usuários têm o mesmo acesso."
      />
      <ListaUsuarios usuarios={usuarios} idAtual={atual.id} />
    </>
  );
}
