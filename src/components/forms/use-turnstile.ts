"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      language: string;
      appearance: "interaction-only";
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    },
  ) => string;
  reset: (widget: string) => void;
  remove: (widget: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const scriptUrl = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

let scriptPromise: Promise<TurnstileApi> | null = null;

function loadTurnstile(): Promise<TurnstileApi> {
  scriptPromise ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = scriptUrl;
    script.async = true;
    script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error()));
    script.onerror = () => {
      scriptPromise = null;
      script.remove();
      reject(new Error());
    };
    document.head.append(script);
  });
  return scriptPromise;
}

export function useTurnstile() {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetRef = useRef<string | null>(null);
  const startedRef = useRef(false);
  const [token, setToken] = useState<string | undefined>();
  const [failed, setFailed] = useState(false);

  const start = useCallback(async () => {
    if (!siteKey || startedRef.current || !containerRef.current) return;
    startedRef.current = true;
    try {
      const api = await loadTurnstile();
      if (!containerRef.current) return;
      widgetRef.current = api.render(containerRef.current, {
        sitekey: siteKey,
        language: "ro",
        appearance: "interaction-only",
        callback: (value) => {
          setFailed(false);
          setToken(value);
        },
        "expired-callback": () => setToken(undefined),
        "error-callback": () => setFailed(true),
      });
    } catch {
      startedRef.current = false;
      setFailed(true);
    }
  }, []);

  const reset = useCallback(() => {
    setToken(undefined);
    if (widgetRef.current) window.turnstile?.reset(widgetRef.current);
  }, []);

  useEffect(
    () => () => {
      if (widgetRef.current) window.turnstile?.remove(widgetRef.current);
    },
    [],
  );

  return { containerRef, start, reset, token, failed, required: Boolean(siteKey) };
}
