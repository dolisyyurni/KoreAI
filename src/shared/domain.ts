export function normalizeDomain(input: string): string | null {
  const raw = input.trim().toLowerCase();
  if (!raw) return null;
  try {
    const host = new URL(raw.includes("://") ? raw : `http://${raw}`).hostname.replace(/^www\./, "");
    return /^([a-z0-9-]+\.)+[a-z0-9-]{2,}$/.test(host) ? host : null;
  } catch {
    return null;
  }
}

export function matchesDomain(host: string, list: string[]): boolean {
  return list.some((d) => host === d || host.endsWith(`.${d}`));
}