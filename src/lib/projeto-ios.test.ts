import { BUNDLE_ID_IOS, ESQUEMA_URL_IOS } from "@/lib/ios-nativo";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("projeto Xcode versionado", () => {
  it("mantém bundle ID, esquema, calshow e o manifesto de privacidade no target", () => {
    const raiz = process.cwd();
    const plist = readFileSync(path.join(raiz, "ios/App/App/Info.plist"), "utf8");
    const pbx = readFileSync(path.join(raiz, "ios/App/App.xcodeproj/project.pbxproj"), "utf8");
    const privacy = readFileSync(path.join(raiz, "ios/App/App/PrivacyInfo.xcprivacy"), "utf8");
    const entitlements = readFileSync(path.join(raiz, "ios/App/App/App.entitlements"), "utf8");

    expect(pbx).toContain(`PRODUCT_BUNDLE_IDENTIFIER = ${BUNDLE_ID_IOS}`);
    expect(pbx).toContain("PrivacyInfo.xcprivacy in Resources");
    expect(pbx).toContain("AuthSessionPlugin.swift in Sources");
    expect(plist).toContain(ESQUEMA_URL_IOS);
    expect(plist).toContain("calshow");
    expect(plist).toContain("Agenda Inteligente");
    expect(privacy).toContain("NSPrivacyCollectedDataTypeEmailAddress");
    expect(privacy).toContain("NSPrivacyAccessedAPICategoryUserDefaults");
    expect(entitlements).toContain("applinks:agendainteligente.net.br");
    const workspace = readFileSync(
      path.join(raiz, "ios/App/App.xcworkspace/contents.xcworkspacedata"),
      "utf8",
    );
    expect(workspace).toContain("App.xcodeproj");
  });
});
