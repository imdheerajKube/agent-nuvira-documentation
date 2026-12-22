export interface SessionState {
  key: string;
  events: string[];
  revision: number;
}

const clone = (state: SessionState): SessionState => ({
  key: state.key,
  events: [...state.events],
  revision: state.revision,
});

const wait = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/** A deliberately simple async store: every read and write takes time. */
export class SessionStore {
  private readonly rows = new Map<string, SessionState>();

  constructor(private readonly delayMs = 2) {}

  async load(key: string): Promise<SessionState> {
    if (this.delayMs > 0) await wait(this.delayMs);
    const row = this.rows.get(key);
    return row ? clone(row) : { key, events: [], revision: 0 };
  }

  async save(state: SessionState): Promise<void> {
    if (this.delayMs > 0) await wait(this.delayMs);
    this.rows.set(state.key, clone(state));
  }
}
