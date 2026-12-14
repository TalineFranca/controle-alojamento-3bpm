import { exigirUsuario } from "@/lib/auth";
import { sair } from "@/app/login/actions";

export default async function Home() {
  const usuario = await exigirUsuario();

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-6">
      <h1 className="text-xl font-semibold">Controle de Alojamento - 3º BPM</h1>
      <p className="text-sm text-slate-600">Conectado como {usuario.email}</p>
      <form action={sair}>
        <button
          type="submit"
          className="h-11 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium hover:bg-slate-50"
        >
          Sair
        </button>
      </form>
    </main>
  );
}
