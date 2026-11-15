/**
 * The live devnet terminal: an external page served by the local live evaluator host of setl8-lev-trading
 * (`scripts/devnet-rehearsal.sh --cluster devnet serve`, normally http://127.0.0.1:8797/). It is a separate
 * program with its own purchase path; this app only links to it, and only when the build names it with
 * `VITE_LIVE_HOST_URL`. Without the variable (the default) no link is rendered anywhere.
 *
 * Accepted: an absolute http(s) URL without credentials, at most 200 characters. Anything else reads as unset.
 */
export function resolveLiveHostUrl(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const value = raw.trim();
  if (value === "" || value.length > 200) return null;
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return null;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  if (url.username !== "" || url.password !== "") return null;
  return url.href;
}

export const liveHostUrl = (
  env: Record<string, unknown> = import.meta.env ?? {},
): string | null => resolveLiveHostUrl(env.VITE_LIVE_HOST_URL);

export const LIVE_HOST_LABEL = "Live devnet terminal";
