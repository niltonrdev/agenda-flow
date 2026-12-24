import { BUNDLE_ID_IOS, ESQUEMA_URL_IOS } from "@/lib/ios-nativo";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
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
    expect(plist).toContain(`<string>${BUNDLE_ID_IOS}</string>`);
    expect(plist).toContain(`<string>${ESQUEMA_URL_IOS}</string>`);
    expect(ESQUEMA_URL_IOS).toBe(BUNDLE_ID_IOS);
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

  it("o deployment target iOS é 15.0 no app e no Podfile (Xcode 27)", () => {
    const raiz = process.cwd();
    const pbx = readFileSync(path.join(raiz, "ios/App/App.xcodeproj/project.pbxproj"), "utf8");
    const podfile = readFileSync(path.join(raiz, "ios/App/Podfile"), "utf8");
    expect(pbx.match(/IPHONEOS_DEPLOYMENT_TARGET = 15\.0;/g)?.length).toBe(4);
    expect(pbx).not.toMatch(/IPHONEOS_DEPLOYMENT_TARGET = 14\.0;/);
    expect(podfile).toContain("platform :ios, '15.0'");
    expect(podfile).toContain("assertDeploymentTarget(installer)");
    expect(podfile).toContain("installer.pods_project.targets.each");
    expect(podfile).toContain("IPHONEOS_DEPLOYMENT_TARGET'] = '15.0'");
  });

  it("o login nativo é ASWebAuthenticationSession, sem SDK Google nem @capacitor/browser", () => {
    const raiz = process.cwd();
    const swift = readFileSync(
      path.join(raiz, "ios/App/App/AuthSessionPlugin.swift"),
      "utf8",
    );
    const pkg = readFileSync(path.join(raiz, "package.json"), "utf8");
    const lock = readFileSync(path.join(raiz, "package-lock.json"), "utf8");
    const js = readFileSync(
      path.join(raiz, "src/app/nativo/contexto-nativo.tsx"),
      "utf8",
    );
    expect(swift).toContain("ASWebAuthenticationSession");
    expect(swift).toContain("callbackURLScheme");
    expect(swift).not.toMatch(/SFSafariViewController\(/);
    expect(swift).not.toMatch(/import SafariServices/);
    expect(swift).not.toMatch(/GIDSignIn|GoogleSignIn/);
    expect(pkg).not.toContain("@capacitor/browser");
    expect(lock).not.toContain("@capacitor/browser");
    expect(js).toContain("AuthSession.start");
    expect(js).not.toContain("@capacitor/browser");
  });

  it("usa UIScene, registra o AuthSession no bridge e pede arm64", () => {
    const raiz = process.cwd();
    const plist = readFileSync(path.join(raiz, "ios/App/App/Info.plist"), "utf8");
    const pbx = readFileSync(path.join(raiz, "ios/App/App.xcodeproj/project.pbxproj"), "utf8");
    const story = readFileSync(
      path.join(raiz, "ios/App/App/Base.lproj/Main.storyboard"),
      "utf8",
    );
    const cena = readFileSync(path.join(raiz, "ios/App/App/SceneDelegate.swift"), "utf8");
    const main = readFileSync(
      path.join(raiz, "ios/App/App/MainViewController.swift"),
      "utf8",
    );
    const delegate = readFileSync(path.join(raiz, "ios/App/App/AppDelegate.swift"), "utf8");
    expect(plist).toContain("UIApplicationSceneManifest");
    expect(plist).toContain("$(PRODUCT_MODULE_NAME).SceneDelegate");
    expect(plist).not.toContain("UIMainStoryboardFile");
    expect(plist).toContain("arm64");
    expect(plist).not.toContain("armv7");
    expect(pbx).toContain("SceneDelegate.swift in Sources");
    expect(pbx).toContain("MainViewController.swift in Sources");
    expect(story).toContain("customClass=\"MainViewController\"");
    expect(story).toContain("customModule=\"App\"");
    expect(story).toContain("customModuleProvider=\"target\"");
    expect(cena).toContain("ApplicationDelegateProxy.shared.application");
    expect(cena).toContain("openURLContexts");
    expect(main).toContain("registerPluginInstance(AuthSessionPlugin())");
    expect(delegate).toContain("configurationForConnecting");
  });
});

describe("splash iOS opção A", () => {
  it("usa verde-floresta #13261D no Capacitor, na launch screen e nos PNGs", async () => {
    const raiz = process.cwd();
    const capacitor = readFileSync(path.join(raiz, "capacitor.config.ts"), "utf8");
    const launch = readFileSync(
      path.join(raiz, "ios/App/App/Base.lproj/LaunchScreen.storyboard"),
      "utf8",
    );
    expect(capacitor).toContain('ios: {');
    expect(capacitor).toMatch(/backgroundColor: "#13261D"/);
    expect(capacitor).toContain('backgroundColor: "#13261D"');
    expect(capacitor.match(/backgroundColor: "#13261D"/g)?.length).toBeGreaterThanOrEqual(3);
    expect(launch).toContain('red="0.07450980392156863"');
    expect(launch).toContain('green="0.14901960784313725"');
    expect(launch).toContain('blue="0.11372549019607843"');

    const arquivos: [string, number][] = [
      ["assets/splash.png", 2732],
      ["assets/splash-dark.png", 2732],
      [
        "ios/App/App/Assets.xcassets/Splash.imageset/Default@1x~universal~anyany.png",
        911,
      ],
      [
        "ios/App/App/Assets.xcassets/Splash.imageset/Default@1x~universal~anyany-dark.png",
        911,
      ],
      [
        "ios/App/App/Assets.xcassets/Splash.imageset/Default@2x~universal~anyany.png",
        1821,
      ],
      [
        "ios/App/App/Assets.xcassets/Splash.imageset/Default@2x~universal~anyany-dark.png",
        1821,
      ],
      [
        "ios/App/App/Assets.xcassets/Splash.imageset/Default@3x~universal~anyany.png",
        2732,
      ],
      [
        "ios/App/App/Assets.xcassets/Splash.imageset/Default@3x~universal~anyany-dark.png",
        2732,
      ],
    ];
    for (const [rel, lado] of arquivos) {
      const absoluto = path.join(raiz, rel);
      expect(existsSync(absoluto), rel).toBe(true);
      expect(statSync(absoluto).size).toBeGreaterThan(8_000);
      const meta = await sharp(absoluto).metadata();
      expect(meta.width, rel).toBe(lado);
      expect(meta.height, rel).toBe(lado);
    }
  });
});
