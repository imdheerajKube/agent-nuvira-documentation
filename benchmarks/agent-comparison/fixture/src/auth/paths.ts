import { resolve } from 'node:path';

export type UserRole = 'admin' | 'editor' | 'viewer';

const ROLES: ReadonlySet<string> = new Set(['admin', 'editor', 'viewer']);

export function validateRole(role: string): role is UserRole {
  return typeof role === 'string' && ROLES.has(role);
}

/**
 * Resolve a document path supplied by a user against the tenant base directory.
 * Public API: callers pass a base directory and a relative path.
 */
export function resolveUserPath(baseDir: string, relativePath: string): string {
  if (typeof baseDir !== 'string' || baseDir.trim().length === 0) {
    throw new Error('base directory is required');
  }
  if (typeof relativePath !== 'string' || relativePath.trim().length === 0) {
    throw new Error('path is required');
  }
  return resolve(baseDir, relativePath);
}
