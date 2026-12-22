import type { SessionStore } from '../store/session-store.js';

export interface WriteJob {
  key: string;
  event: string;
}

/** Buffers session writes and flushes the current batch. */
export class WriteQueue {
  private pending: WriteJob[] = [];

  constructor(private readonly store: SessionStore) {}

  enqueue(job: WriteJob): void {
    this.pending.push({ ...job });
  }

  pendingCount(): number {
    return this.pending.length;
  }

  async flush(): Promise<void> {
    const batch = this.pending.splice(0);
    await Promise.all(
      batch.map(async (job) => {
        const state = await this.store.load(job.key);
        if (!state.events.includes(job.event)) {
          state.events.push(job.event);
          state.revision += 1;
          await this.store.save(state);
        }
      }),
    );
  }
}
