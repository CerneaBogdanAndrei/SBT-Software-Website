import { SiteCheckError } from "./safe-request";

export function createLimiter(maximum: number) {
  let active = 0;
  return {
    async run<Result>(task: () => Promise<Result>): Promise<Result> {
      if (active >= maximum) throw new SiteCheckError("busy");
      active += 1;
      try {
        return await task();
      } finally {
        active -= 1;
      }
    },
  };
}
