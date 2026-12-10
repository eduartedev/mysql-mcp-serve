import { EventEmitter } from "node:events";
import { installProcessShutdown } from "./shared/shutdown.js";

class FakeStdin extends EventEmitter {
  off(event: string | symbol, listener: (...args: unknown[]) => void): this {
    return this.removeListener(event, listener);
  }
}

describe("installProcessShutdown", () => {
  it("ejecuta cleanup una sola vez si end y close llegan juntos", async () => {
    const stdin = new FakeStdin();
    let cleanupCalls = 0;
    let exitCode: number | undefined;

    installProcessShutdown(
      async () => {
        cleanupCalls += 1;
      },
      {
        stdin: stdin as unknown as NodeJS.ReadableStream,
        signals: [],
        exit: (code) => {
          exitCode = code;
        },
        timeoutMs: 50,
      },
    );

    stdin.emit("end");
    stdin.emit("close");

    await new Promise((r) => setTimeout(r, 20));
    expect(cleanupCalls).toBe(1);
    expect(exitCode).toBe(0);
  });

  it("sale aunque cleanup tarde más que el timeout", async () => {
    const stdin = new FakeStdin();
    let exitCode: number | undefined;

    installProcessShutdown(() => new Promise(() => undefined), {
      stdin: stdin as unknown as NodeJS.ReadableStream,
      signals: [],
      exit: (code) => {
        exitCode = code;
      },
      timeoutMs: 30,
    });

    stdin.emit("end");
    await new Promise((r) => setTimeout(r, 80));
    expect(exitCode).toBe(0);
  });
});
