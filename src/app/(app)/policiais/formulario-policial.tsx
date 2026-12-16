"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Campo } from "@/components/campo";
import { MensagemErro } from "@/components/mensagem-erro";
import { useAvisar } from "@/components/avisos";
import { CORES_SEXO } from "@/components/cores";
import { classeBotaoPrimario, classeBotaoSecundario, classeInput } from "@/components/estilos";
import { formatarTelefone } from "@/lib/telefone";
import { MAX_IDENTIFICACAO, MAX_TELEFONE } from "@/lib/validacao-policial";
import { NOME_ALOJAMENTO, NOME_SEXO, type Alojamento, type Policial, type Sexo } from "@/lib/tipos";
import { salvarPolicial } from "./acoes";

type FormularioPolicialProps = {
  policial?: Policial;
  alojamentoAtual?: Alojamento | null;
  aoConcluir: () => void;
};

export function FormularioPolicial({ policial, alojamentoAtual, aoConcluir }: FormularioPolicialProps) {
  const avisar = useAvisar();
  const [telefone, setTelefone] = useState(policial?.telefone ?? "");
  const [sexo, setSexo] = useState<Sexo | "">(policial?.sexo ?? "");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, iniciarEnvio] = useTransition();

  const sexoBloqueado = Boolean(policial && alojamentoAtual);

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!sexo) {
      setErro("Selecione o sexo.");
      return;
    }
    const formData = new FormData(evento.currentTarget);
    if (sexoBloqueado && policial) {
      formData.set("sexo", policial.sexo);
    }
    setErro(null);
    iniciarEnvio(async () => {
      const resultado = await salvarPolicial(formData);
      if (resultado.ok) {
        avisar(resultado.mensagem ?? "Policial salvo.");
        aoConcluir();
      } else {
        setErro(resultado.erro);
      }
    });
  }

  return (
    <form onSubmit={enviar} className="flex flex-col gap-4">
      {policial && <input type="hidden" name="id" value={policial.id} />}

      <Campo
        rotulo="Identificação"
        htmlFor="identificacao"
        ajuda="Posto/graduação, matrícula e nome, como preferir."
      >
        <input
          id="identificacao"
          name="identificacao"
          required
          maxLength={MAX_IDENTIFICACAO}
          autoComplete="off"
          autoCapitalize="words"
          placeholder="Ex.: 3º Sgt 12345 Fulano de Tal"
          defaultValue={policial?.identificacao}
          className={classeInput}
        />
      </Campo>

      <Campo rotulo="Telefone" htmlFor="telefone" opcional>
        <input
          id="telefone"
          name="telefone"
          type="tel"
          inputMode="tel"
          autoComplete="off"
          maxLength={MAX_TELEFONE}
          placeholder="(00) 00000-0000"
          value={telefone}
          onChange={(e) => setTelefone(formatarTelefone(e.target.value))}
          className={classeInput}
        />
      </Campo>

      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-sm font-medium text-slate-700">Sexo</legend>
        <div className="grid grid-cols-2 gap-3">
          {(["F", "M"] as const).map((opcao) => (
            <label
              key={opcao}
              className={`flex h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border text-sm font-medium transition-colors has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-slate-900/30 ${
                sexo === opcao ? CORES_SEXO[opcao].opcao : "border-slate-300 bg-white text-slate-700"
              }`}
            >
              <input
                type="radio"
                name="sexo"
                value={opcao}
                checked={sexo === opcao}
                disabled={sexoBloqueado}
                onChange={() => setSexo(opcao)}
                className="sr-only"
              />
              {NOME_SEXO[opcao]}
            </label>
          ))}
        </div>
        {sexoBloqueado && alojamentoAtual && (
          <p className="text-xs text-slate-500">
            Está no Alojamento {NOME_ALOJAMENTO[alojamentoAtual]}. Registre a saída para poder
            alterar o sexo.
          </p>
        )}
        {!sexoBloqueado && (
          <p className="text-xs text-slate-500">
            Define o alojamento: Feminino → Alojamento Feminino, Masculino → Alojamento Masculino.
          </p>
        )}
      </fieldset>

      <MensagemErro texto={erro} />

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={aoConcluir} className={classeBotaoSecundario}>
          Cancelar
        </button>
        <button type="submit" disabled={enviando} className={classeBotaoPrimario}>
          {enviando ? "Salvando..." : policial ? "Salvar alterações" : "Cadastrar"}
        </button>
      </div>
    </form>
  );
}
