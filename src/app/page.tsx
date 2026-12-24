import { AcoesInicio } from "@/app/acoes-inicio";
import { DestaquesInicio } from "@/app/destaques-inicio";
import { RodapeLegal } from "@/app/legal";
import { MarcaCartao } from "@/app/marca";
import { NOME_DO_APP } from "@/lib/urls-app";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: `${NOME_DO_APP} — conversa com o seu Google Agenda`,
  description:
    "Consulte, marque, altere ou cancele compromissos no seu Google Agenda por voz ou texto. Tudo só é gravado depois da sua confirmação.",
};

export default function PaginaInicial() {
  return (
    <article className="pagina-inicio">
      <header className="entrada-hero">
        <MarcaCartao />
        <h1 className="entrada-titulo">{NOME_DO_APP}</h1>
        <p className="entrada-texto">
          Consulte, marque, altere ou cancele compromissos no seu Google Agenda
          por voz ou texto. Tudo só é gravado depois da sua confirmação.
        </p>
      </header>

      <DestaquesInicio />
      <AcoesInicio />
      <RodapeLegal />
    </article>
  );
}
