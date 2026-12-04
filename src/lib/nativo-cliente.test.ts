import { deveInterceptarCliqueNativo, hrefEhLoginGoogle } from "@/lib/nativo-cliente";
import { urlCalendarioNativoIos } from "@/lib/link-calendario";
import { describe, expect, it } from "vitest";

describe("interceptação nativa de cliques", () => {
  it("na web não intercepta login nem calshow — o href continua valendo", () => {
    const calshow = urlCalendarioNativoIos("2026-11-10");
    expect(deveInterceptarCliqueNativo("/api/auth/google", false)).toBeNull();
    expect(deveInterceptarCliqueNativo(calshow, false)).toBeNull();
    expect(hrefEhLoginGoogle("/api/auth/google")).toBe(true);
    expect(hrefEhLoginGoogle("/api/auth/google/callback")).toBe(false);
  });

  it("no iOS nativo intercepta login Google e calshow", () => {
    expect(deveInterceptarCliqueNativo("/api/auth/google", true)).toBe("login");
    expect(
      deveInterceptarCliqueNativo("https://agendainteligente.net.br/api/auth/google", true),
    ).toBe("login");
    expect(deveInterceptarCliqueNativo(urlCalendarioNativoIos("2026-11-10"), true)).toBe(
      "calshow",
    );
  });
});
