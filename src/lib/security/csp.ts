type CspInput = {
  scriptHashes: readonly string[];
  analyticsOrigin: string | null;
  development: boolean;
};

const turnstileOrigin = "https://challenges.cloudflare.com";

export function buildContentSecurityPolicy(input: CspInput): string {
  const analytics = input.analyticsOrigin ? [input.analyticsOrigin] : [];
  const inlineScripts = input.development
    ? ["'unsafe-inline'", "'unsafe-eval'"]
    : input.scriptHashes.map((hash) => `'${hash}'`);
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", turnstileOrigin, ...analytics, ...inlineScripts],
    "style-src": ["'self'", ...(input.development ? ["'unsafe-inline'"] : [])],
    "img-src": ["'self'", "data:"],
    "font-src": ["'self'"],
    "connect-src": ["'self'", ...analytics, ...(input.development ? ["ws:"] : [])],
    "frame-src": [turnstileOrigin],
    "frame-ancestors": ["'none'"],
    "form-action": ["'self'"],
    "base-uri": ["'none'"],
    "object-src": ["'none'"],
  };
  const policy = Object.entries(directives).map(([name, values]) => `${name} ${values.join(" ")}`);
  return policy.join("; ");
}

export function originOf(url: string | undefined): string | null {
  if (!url) return null;
  try {
    return new URL(url).origin;
  } catch {
    return null;
  }
}
