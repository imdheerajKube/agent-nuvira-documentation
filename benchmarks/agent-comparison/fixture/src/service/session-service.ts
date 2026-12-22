import { SessionStore, type SessionState } from '../store/session-store.js';
import { WriteQueue } from '../queue/write-queue.js';

export interface SessionServiceOptions {
  delayMs?: number;
}

/** Public session API: append one event, then return the stored state. */
export class SessionService {
  readonly store: SessionStore;
  readonly queue: WriteQueue;

  constructor(options: SessionServiceOptions = {}) {
    this.store = new SessionStore(options.delayMs ?? 2);
    this.queue = new WriteQueue(this.store);
  }

  async record(key: string, event: string): Promise<SessionState> {
    this.queue.enqueue({ key, event });
    await this.queue.flush();
    return this.store.load(key);
  }

  async read(key: string): Promise<SessionState> {
    return this.store.load(key);
  }
}
