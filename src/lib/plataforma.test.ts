import {
  abrirLinkCalendario,
  ehIosNativo,
  ehPlataformaNativa,
  ehUrlCalshow,
} from "@/lib/plataforma";
import { urlCalendarioNativoIos } from "@/lib/link-calendario";
import { describe, expect, it, vi } from "vitest";

describe("detecção de plataforma nativa", () => {
  it("web e ausência de Capacitor não são nativos", () => {
    expect(ehPlataformaNativa(undefined)).toBe(false);
    expect(ehPlataformaNativa({ isNativePlatform: () => false })).toBe(false);
    expect(
      ehIosNativo({ isNativePlatform: () => false, getPlatform: () => "ios" }),
    ).toBe(false);
  });

  it("só trata iOS nativo quando Capacitor.isNativePlatform() é verdadeiro", () => {
    expect(
      ehPlataformaNativa({ isNativePlatform: () => true, getPlatform: () => "ios" }),
    ).toBe(true);
    expect(
      ehIosNativo({ isNativePlatform: () => true, getPlatform: () => "ios" }),
    ).toBe(true);
    expect(
      ehIosNativo({ isNativePlatform: () => true, getPlatform: () => "android" }),
    ).toBe(false);
  });
});

describe("calshow no app iOS", () => {
  it("reconhece o esquema calshow e abre via API nativa no Capacitor", async () => {
    const url = urlCalendarioNativoIos("2026-11-10");
    expect(ehUrlCalshow(url)).toBe(true);
    expect(ehUrlCalshow("https://calendar.google.com/calendar/r/week/2026/11/10")).toBe(
      false,
    );

    const abrirNativo = vi.fn(async () => undefined);
    const abrirWeb = vi.fn();
    await expect(
      abrirLinkCalendario({ url, nativo: true, abrirNativo, abrirWeb }),
    ).resolves.toBe("nativo");
    expect(abrirNativo).toHaveBeenCalledWith(url);
    expect(abrirWeb).not.toHaveBeenCalled();
  });

  it("na web não chama App.openUrl e deixa o href calshow intacto", async () => {
    const url = urlCalendarioNativoIos("2026-11-10");
    const abrirNativo = vi.fn(async () => undefined);
    const abrirWeb = vi.fn();
    await expect(
      abrirLinkCalendario({ url, nativo: false, abrirNativo, abrirWeb }),
    ).resolves.toBe("web");
    expect(abrirNativo).not.toHaveBeenCalled();
    expect(abrirWeb).toHaveBeenCalledWith(url);
  });
});
