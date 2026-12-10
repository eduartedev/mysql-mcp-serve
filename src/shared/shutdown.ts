export type ShutdownDeps = {
  stdin?: NodeJS.ReadableStream;
  signals?: NodeJS.Signals[];
  exit?: (code: number) => void;
  timeoutMs?: number;
};

/**
 * Exits when the MCP parent closes stdio or sends a stop signal.
 * Keeps a single run so end+close or repeated signals do not race.
 */
export function installProcessShutdown(
  cleanup: () => void | Promise<void>,
  deps: ShutdownDeps = {},
): () => void {
  let ran = false;
  const stdin = deps.stdin ?? process.stdin;
  const signals = deps.signals ?? (["SIGINT", "SIGTERM"] as NodeJS.Signals[]);
  const exit = deps.exit ?? ((code: number) => process.exit(code));
  const timeoutMs = deps.timeoutMs ?? 2_000;

  const run = (): void => {
    if (ran) return;
    ran = true;
    const done = Promise.resolve()
      .then(() => cleanup())
      .catch(() => undefined);
    const timedOut = new Promise<void>((resolve) => {
      setTimeout(resolve, timeoutMs);
    });
    void Promise.race([done, timedOut]).finally(() => exit(0));
  };

  stdin.on("end", run);
  stdin.on("close", run);
  for (const signal of signals) {
    process.on(signal, run);
  }

  return () => {
    stdin.off("end", run);
    stdin.off("close", run);
    for (const signal of signals) {
      process.off(signal, run);
    }
  };
}
