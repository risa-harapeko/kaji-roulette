import { describe, expect, it } from "vitest";
import { homeStatus } from "./home";

describe("homeStatus", () => {
  it.each([0, 1])("結果がなく家事が%i件なら、登録を勧める", (n) => {
    expect(homeStatus(n, false)).toBe("setup");
  });

  it("結果がなく家事が2件以上なら、回せる", () => {
    expect(homeStatus(2, false)).toBe("ready");
  });

  it.each([0, 1, 2])("結果があれば、家事が%i件でも結果を勧める", (n) => {
    expect(homeStatus(n, true)).toBe("result");
  });
});
