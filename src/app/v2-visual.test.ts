import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

describe("tokens visuais V2 Pro Max", () => {
  it("define a paleta aprovada, tabular-nums e o emblema sem quadrado", () => {
    const css = readFileSync(
      path.join(process.cwd(), "src/app/globals.css"),
      "utf8",
    );
    const marca = readFileSync(
      path.join(process.cwd(), "src/app/marca.tsx"),
      "utf8",
    );
    expect(css).toContain("--bg: #f5f7f5");
    expect(css).toContain("--forest: #13261d");
    expect(css).toContain("--primary: #1f5c3f");
    expect(css).toContain("--splash-dark-bg: #13261d");
    expect(css).toContain("--splash-check-mint: #5cc489");
    expect(css).toContain("--shadow-sheet:");
    expect(css).toContain("font-variant-numeric: tabular-nums");
    expect(css).toContain("-apple-system");
    expect(marca).toContain("currentColor");
    expect(marca).toContain("var(--logo-check, #1F5C3F)");
    expect(marca).toContain('viewBox="0 0 128 128"');
    expect(marca).not.toMatch(/width="1024"/);
  });
});
