export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { verifyRuntime } = await import("./instrumentation-node");
    verifyRuntime();
  }
}
