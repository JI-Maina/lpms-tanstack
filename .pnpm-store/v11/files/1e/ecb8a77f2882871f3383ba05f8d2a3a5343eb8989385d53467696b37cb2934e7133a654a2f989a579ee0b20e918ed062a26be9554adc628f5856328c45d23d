import { ListenOptions, WorkerHooks } from "./types.mjs";
import { BaseEnvRunner, EnvRunnerData, EnvRunnerPluginOption } from "./common-base-runner.mjs";
export declare class NodeWorkerEnvRunner extends BaseEnvRunner {
  #private;
  constructor(opts: {
    name: string;
    workerEntry?: string;
    hooks?: WorkerHooks;
    data?: EnvRunnerData;
    /** Host-side transform plugins (see `EnvRunnerPluginOption`). */
    plugins?: EnvRunnerPluginOption[];
    /** Serve on this public address from the worker (see `ListenOptions`). */
    listen?: ListenOptions;
    /**
     * Once ready, start the worker of the next runner: it loads its
     * dependencies (srvx, crossws, env-runner) ahead of time and only imports
     * the entry when that runner starts. Built-in worker (no `workerEntry`) only.
     *
     * Default: once the process has started a second runner (it reloads),
     * except with `listen`. `true`: from the first runner on. `false`: never.
     */
    prewarm?: boolean;
  });
  sendMessage(message: unknown): void;
  protected _hasRuntime(): boolean;
  protected _runtimeType(): string;
  protected _closeRuntime(): Promise<void>;
}