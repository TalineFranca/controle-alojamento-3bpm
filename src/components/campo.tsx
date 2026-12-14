import type { ReactNode } from "react";

type CampoProps = {
  rotulo: string;
  htmlFor: string;
  opcional?: boolean;
  ajuda?: string;
  children: ReactNode;
};

export function Campo({ rotulo, htmlFor, opcional, ajuda, children }: CampoProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-slate-700">
        {rotulo}
        {opcional && <span className="font-normal text-slate-500"> (opcional)</span>}
      </label>
      {children}
      {ajuda && <p className="text-xs text-slate-500">{ajuda}</p>}
    </div>
  );
}
