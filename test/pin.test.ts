import { describe, expect, it } from "vitest";
import { checkPin, createPin } from "../src/shared/pin";

describe("pin", () => {
  it("Verify PIN", async () => {
    const stored = await createPin("4821");
    expect(await checkPin("4821", stored)).toBe(true);
    expect(await checkPin("0000", stored)).toBe(false);
    expect(await checkPin("", null)).toBe(true);
  });
});