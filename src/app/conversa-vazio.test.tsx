/** @vitest-environment jsdom */

import {
  AVISO_CONFIRMACAO_VAZIO,
  ConversaVazio,
  SUGESTOES_CONVERSA,
  saudacaoConversa,
} from "@/app/conversa-vazio";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("estado vazio da Conversa", () => {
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

  it("saúda com o prefixo da conta e oferece 4 chips", () => {
    expect(saudacaoConversa("usuario@exemplo.com", true)).toBe("Olá, usuario!");
    expect(saudacaoConversa(null, false)).toBe("Olá!");

    const onEnviar = vi.fn();
    const onPreencher = vi.fn();
    act(() => {
      root.render(
        <ConversaVazio
          email="usuario@exemplo.com"
          conectado
          onEnviar={onEnviar}
          onPreencher={onPreencher}
        />,
      );
    });

    const texto = container.textContent ?? "";
    expect(texto).toContain("Olá, usuario!");
    expect(texto).toMatch(/Experimente perguntar/i);
    expect(texto).toContain(AVISO_CONFIRMACAO_VAZIO);
    expect(texto).not.toMatch(/Sobre o ditado/);
    for (const item of SUGESTOES_CONVERSA) {
      expect(texto).toContain(item.texto);
    }

    const chips = [...container.querySelectorAll("button.conversa-vazio-chip")];
    expect(chips).toHaveLength(4);
    act(() => {
      chips[0]?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
      chips[3]?.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
    expect(onEnviar).toHaveBeenCalledWith("O que tenho hoje?");
    expect(onPreencher).toHaveBeenCalledWith("Marcar compromisso");
  });
});
