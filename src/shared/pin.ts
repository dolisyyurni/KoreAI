import type { Settings } from "./types";

const hex = (b: ArrayBuffer | Uint8Array) =>
  Array.from(new Uint8Array(b as ArrayBuffer), (x) => x.toString(16).padStart(2, "0")).join("");

async function derive(pin: string, salt: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: enc.encode(salt), iterations: 200_000 }, key, 256));
}

export async function createPin(pin: string): Promise<NonNullable<Settings["pin"]>> {
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  return { salt, hash: await derive(pin, salt) };
}

export async function checkPin(pin: string, stored: Settings["pin"]): Promise<boolean> {
  return !stored || (await derive(pin, stored.salt)) === stored.hash;
}