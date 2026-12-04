import { documentoAasa, teamIdApple } from "@/lib/aasa";
import { BUNDLE_ID_IOS, CAMINHO_OAUTH_NATIVO } from "@/lib/ios-nativo";
import { describe, expect, it } from "vitest";

describe("apple-app-site-association", () => {
  it("usa TEAM_ID placeholder até o Nilton definir APPLE_TEAM_ID", () => {
    expect(teamIdApple({})).toBe("TEAM_ID");
    const doc = documentoAasa({});
    expect(doc.applinks.details[0]?.appID).toBe(
      `TEAM_ID.com.niltonrdev.agendainteligente`,
    );
    expect(BUNDLE_ID_IOS).toBe("com.niltonrdev.agendainteligente");
    expect(doc.applinks.details[0]?.paths).toContain(CAMINHO_OAUTH_NATIVO);
  });

  it("substitui o Team ID real quando a variável existe", () => {
    expect(teamIdApple({ APPLE_TEAM_ID: "9A8B7C6D5E" })).toBe("9A8B7C6D5E");
    expect(documentoAasa({ APPLE_TEAM_ID: "9A8B7C6D5E" }).applinks.details[0]?.appID).toBe(
      `9A8B7C6D5E.${BUNDLE_ID_IOS}`,
    );
  });
});
