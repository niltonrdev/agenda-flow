/** @vitest-environment jsdom */

import {
  BotoesConfirmacaoPendente,
  DICA_CONFIRMAR_POR_VOZ,
  ROTULO_CANCELAR_CONFIRMACAO,
  ROTULO_CONFIRMAR,
  pareceListaCompromissos,
  rotuloAcaoConfirmacao,
} from "@/app/conversa-confirmacao";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("botões Confirmar e Cancelar no card de confirmação", () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => {
      root.unmount();
    });
    container.remove();
  });

  it("dispara confirmação e recusa, e desabilita com carregamento", () => {
    const onConfirmar = vi.fn();
    const onCancelar = vi.fn();
    act(() => {
      root.render(
        <BotoesConfirmacaoPendente
          visivel
          carregando={false}
          onConfirmar={onConfirmar}
          onCancelar={onCancelar}
        />,
      );
    });

    const grupo = container.querySelector("[role='group']");
    expect(grupo?.getAttribute("aria-label")).toBe("Confirmar ou cancelar");
    const confirmar = [...container.querySelectorAll("button")].find(
      (b) => b.textContent === ROTULO_CONFIRMAR,
    );
    const cancelar = [...container.querySelectorAll("button")].find(
      (b) => b.textContent === ROTULO_CANCELAR_CONFIRMACAO,
    );
    expect(confirmar).toBeDefined();
    expect(cancelar).toBeDefined();
    expect(container.textContent).toContain(DICA_CONFIRMAR_POR_VOZ);

    act(() => {
      confirmar?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      cancelar?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    expect(onConfirmar).toHaveBeenCalledTimes(1);
    expect(onCancelar).toHaveBeenCalledTimes(1);

    act(() => {
      root.render(
        <BotoesConfirmacaoPendente
          visivel
          carregando
          onConfirmar={onConfirmar}
          onCancelar={onCancelar}
        />,
      );
    });
    expect(
      [...container.querySelectorAll("button")].every((b) => b.disabled),
    ).toBe(true);
  });

  it("não renderiza quando não há confirmação pendente", () => {
    act(() => {
      root.render(
        <BotoesConfirmacaoPendente
          visivel={false}
          carregando={false}
          onConfirmar={() => {}}
          onCancelar={() => {}}
        />,
      );
    });
    expect(container.querySelector("button")).toBeNull();
  });

  it("classifica o card de compromisso e o selo da ação", () => {
    expect(pareceListaCompromissos("Dentista, 15h–16h")).toBe(true);
    expect(
      pareceListaCompromissos("Confirmação: Dentista, amanhã, das 15h às 16h."),
    ).toBe(false);
    expect(rotuloAcaoConfirmacao("marcar_pontual")).toBe("Marcar");
    expect(rotuloAcaoConfirmacao("alterar_periodo")).toBe("Alterar");
    expect(rotuloAcaoConfirmacao("cancelar_pontual")).toBe("Cancelar");
  });
});
