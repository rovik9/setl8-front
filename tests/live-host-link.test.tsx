import { afterEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import {
  LIVE_HOST_LABEL,
  liveHostUrl,
  resolveLiveHostUrl,
} from "../src/data/liveHost";

afterEach(() => vi.unstubAllEnvs());

describe("the live devnet terminal link", () => {
  it("is unset by default, so no link is rendered", () => {
    expect(liveHostUrl({})).toBeNull();
    expect(liveHostUrl({ VITE_LIVE_HOST_URL: "" })).toBeNull();
    expect(liveHostUrl()).toBeNull();
  });

  it("accepts an absolute http(s) URL and nothing else", () => {
    expect(resolveLiveHostUrl("http://127.0.0.1:8797/")).toBe(
      "http://127.0.0.1:8797/",
    );
    expect(resolveLiveHostUrl(" http://127.0.0.1:8797 ")).toBe(
      "http://127.0.0.1:8797/",
    );
    expect(resolveLiveHostUrl("https://live.example.test/terminal")).toBe(
      "https://live.example.test/terminal",
    );
    for (const bad of [
      undefined,
      null,
      1,
      "",
      "   ",
      "127.0.0.1:8797",
      "/terminal",
      "javascript:alert(1)",
      "data:text/html,x",
      "ftp://host/",
      "http://user:pass@host/",
      `http://host/${"a".repeat(200)}`,
    ]) {
      expect(resolveLiveHostUrl(bad), String(bad)).toBeNull();
    }
  });

  it("reads the build variable", () => {
    vi.stubEnv("VITE_LIVE_HOST_URL", "http://127.0.0.1:8797/");
    expect(liveHostUrl()).toBe("http://127.0.0.1:8797/");
  });

  it("is rendered by the two pages only behind that value, as an external link", () => {
    for (const file of ["src/pages/Landing.tsx", "src/pages/MyAccount.tsx"]) {
      const text = readFileSync(file, "utf8");
      expect(text, file).toContain("const liveHost = liveHostUrl();");
      expect(
        text.match(
          /\{liveHost && \(\s*<a href=\{liveHost\} target="_blank" rel="noreferrer">/g,
        ),
        file,
      ).toHaveLength(1);
      expect(text, file).toContain("{LIVE_HOST_LABEL}");
    }
    expect(LIVE_HOST_LABEL).toBe("Live devnet terminal");
    // the purchase gate does not know this link
    expect(readFileSync("src/buy/executionGate.ts", "utf8")).not.toMatch(
      /liveHost|LIVE_HOST/,
    );
  });
});
