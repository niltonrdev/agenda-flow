import {
  LIMIAR_TOQUE_MS,
  acaoAoSoltarMicrofone,
  destinoDoGestoMicrofone,
  mostraAcoesGravacaoTravada,
} from "@/lib/gesto-microfone";
import { describe, expect, it } from "vitest";

const ORIGEM = { x: 200, y: 400 };

describe("gesto do microfone (toque e segurar)", () => {
  it("perto da origem continua segurando", () => {
    expect(destinoDoGestoMicrofone(ORIGEM, { x: 210, y: 390 })).toBe("segurar");
  });

  it("arrastar para cima não trava; continua segurando", () => {
    expect(destinoDoGestoMicrofone(ORIGEM, { x: 200, y: 330 })).toBe("segurar");
  });

  it("arrastar para a esquerda cancela; para a direita não", () => {
    expect(destinoDoGestoMicrofone(ORIGEM, { x: 120, y: 400 })).toBe("cancela");
    expect(destinoDoGestoMicrofone(ORIGEM, { x: 280, y: 405 })).toBe("segurar");
  });

  it("toque curto sem arraste deixa a gravação em mãos livres", () => {
    expect(acaoAoSoltarMicrofone("segurar", 80)).toBe("manter");
    expect(acaoAoSoltarMicrofone("segurar", LIMIAR_TOQUE_MS - 1)).toBe("manter");
  });

  it("segurar além do limiar e soltar sem arraste finaliza", () => {
    expect(acaoAoSoltarMicrofone("segurar", LIMIAR_TOQUE_MS)).toBe("parar");
    expect(acaoAoSoltarMicrofone("segurar", 800)).toBe("parar");
  });

  it("arrastar para a esquerda cancela em toque rápido ou longo", () => {
    expect(acaoAoSoltarMicrofone("cancela", 50)).toBe("cancelar");
    expect(acaoAoSoltarMicrofone("cancela", 800)).toBe("cancelar");
  });

  it("gravação em mãos livres mostra Cancelar e Enviar", () => {
    expect(mostraAcoesGravacaoTravada("travado")).toBe(true);
    expect(mostraAcoesGravacaoTravada("segurando")).toBe(false);
    expect(mostraAcoesGravacaoTravada("idle")).toBe(false);
  });
});
