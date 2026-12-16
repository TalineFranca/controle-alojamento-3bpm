"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Campo } from "@/components/campo";
import { MensagemErro } from "@/components/mensagem-erro";
import { useAvisar } from "@/components/avisos";
import { CamposSexoCirculo } from "@/components/campos-sexo-circulo";
import { classeBotaoPrimario, classeBotaoSecundario, classeInput } from "@/components/estilos";
import { formatarTelefone } from "@/lib/telefone";
import { MAX_IDENTIFICACAO, MAX_TELEFONE } from "@/lib/validacao-policial";
import { NOME_ALOJAMENTO, type Alojamento, type Circulo, type Policial, type Sexo } from "@/lib/tipos";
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
  const [circulo, setCirculo] = useState<Circulo | "">(policial?.circulo ?? "");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, iniciarEnvio] = useTransition();

  const sexoBloqueado = Boolean(policial && alojamentoAtual);

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!sexo) {
      setErro("Selecione o sexo.");
      return;
    }
    if (sexo === "M" && !circulo) {
      setErro("Informe se o policial é praça ou oficial.");
      return;
    }
    const formData = new FormData(evento.currentTarget);
    if (sexoBloqueado && policial) {
      formData.set("sexo", policial.sexo);
      formData.set("circulo", policial.circulo ?? "");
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

      <div className="flex flex-col gap-4">
        <CamposSexoCirculo
          sexo={sexo}
          circulo={circulo}
          aoMudarSexo={setSexo}
          aoMudarCirculo={setCirculo}
          bloqueado={sexoBloqueado}
        />
        {sexoBloqueado && alojamentoAtual && (
          <p className="-mt-2 text-xs text-slate-500">
            Está no Alojamento {NOME_ALOJAMENTO[alojamentoAtual]}. Registre a saída para poder
            alterar estes dados.
          </p>
        )}
        {!sexoBloqueado && (
          <p className="-mt-2 text-xs text-slate-500">
            Define o alojamento: Feminino, Masculino Praças ou Masculino Oficiais.
          </p>
        )}
      </div>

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
