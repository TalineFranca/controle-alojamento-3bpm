"use client";

import { CORES_CIRCULO, CORES_SEXO } from "@/components/cores";
import { NOME_CIRCULO, NOME_SEXO, type Circulo, type Sexo } from "@/lib/tipos";

type Opcao<T extends string> = {
  valor: T;
  rotulo: string;
  classeAtiva: string;
};

const OPCOES_SEXO: Opcao<Sexo>[] = (["F", "M"] as const).map((valor) => ({
  valor,
  rotulo: NOME_SEXO[valor],
  classeAtiva: CORES_SEXO[valor].opcao,
}));

const OPCOES_CIRCULO: Opcao<Circulo>[] = (["PRACA", "OFICIAL"] as const).map((valor) => ({
  valor,
  rotulo: NOME_CIRCULO[valor],
  classeAtiva: CORES_CIRCULO[valor].opcao,
}));

type CamposSexoCirculoProps = {
  sexo: Sexo | "";
  circulo: Circulo | "";
  aoMudarSexo: (sexo: Sexo) => void;
  aoMudarCirculo: (circulo: Circulo) => void;
  bloqueado?: boolean;
};

export function CamposSexoCirculo({
  sexo,
  circulo,
  aoMudarSexo,
  aoMudarCirculo,
  bloqueado,
}: CamposSexoCirculoProps) {
  return (
    <>
      <GrupoOpcoes
        legenda="Sexo"
        nome="sexo"
        opcoes={OPCOES_SEXO}
        valor={sexo}
        aoMudar={aoMudarSexo}
        bloqueado={bloqueado}
      />
      {sexo === "M" && (
        <GrupoOpcoes
          legenda="Praça ou oficial?"
          nome="circulo"
          opcoes={OPCOES_CIRCULO}
          valor={circulo}
          aoMudar={aoMudarCirculo}
          bloqueado={bloqueado}
        />
      )}
    </>
  );
}

function GrupoOpcoes<T extends string>({
  legenda,
  nome,
  opcoes,
  valor,
  aoMudar,
  bloqueado,
}: {
  legenda: string;
  nome: string;
  opcoes: Opcao<T>[];
  valor: T | "";
  aoMudar: (valor: T) => void;
  bloqueado?: boolean;
}) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1.5 text-sm font-medium text-slate-700">{legenda}</legend>
      <div className="grid grid-cols-2 gap-3">
        {opcoes.map((opcao) => (
          <label
            key={opcao.valor}
            className={`flex h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border text-sm font-medium transition-colors has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-60 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-slate-900/30 ${
              valor === opcao.valor ? opcao.classeAtiva : "border-slate-300 bg-white text-slate-700"
            }`}
          >
            <input
              type="radio"
              name={nome}
              value={opcao.valor}
              checked={valor === opcao.valor}
              disabled={bloqueado}
              onChange={() => aoMudar(opcao.valor)}
              className="sr-only"
            />
            {opcao.rotulo}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
