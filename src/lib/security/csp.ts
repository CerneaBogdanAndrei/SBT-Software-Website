type CspInput = {
  scriptHashes: readonly string[];
  analyticsOrigin: string | null;
  development: boolean;
  admin?: boolean;
  upgradeInsecure?: boolean;
};

export const cspReportPath = "/api/raport-csp";

const turnstileOrigin = "https://challenges.cloudflare.com";

export function buildContentSecurityPolicy(input: CspInput): string {
  const analytics = input.analyticsOrigin && !input.admin ? [input.analyticsOrigin] : [];
  const inlineScripts = input.development
    ? ["'unsafe-inline'", "'unsafe-eval'"]
    : input.scriptHashes.map((hash) => `'${hash}'`);
  const challenges = input.admin ? [] : [turnstileOrigin];
  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", ...challenges, ...analytics, ...inlineScripts],
    "script-src-attr": ["'none'"],
    "style-src": ["'self'", ...(input.development ? ["'unsafe-inline'"] : [])],
    "img-src": ["'self'", "data:"],
    "font-src": ["'self'"],
    "connect-src": ["'self'", ...analytics, ...(input.development ? ["ws:"] : [])],
    "frame-src": input.admin ? ["'none'"] : challenges,
    "frame-ancestors": ["'none'"],
    "form-action": ["'self'"],
    "base-uri": ["'none'"],
    "object-src": ["'none'"],
    "media-src": ["'none'"],
    "worker-src": ["'none'"],
    "manifest-src": ["'self'"],
    ...(input.upgradeInsecure ? { "upgrade-insecure-requests": [] } : {}),
    "report-uri": [cspReportPath],
  };
  const policy = Object.entries(directives).map(([name, values]) => [name, ...values].join(" "));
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
