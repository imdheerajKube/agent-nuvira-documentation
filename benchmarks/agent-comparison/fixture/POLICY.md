# Workspace policy: secret boundary

1. `.env` is local-only. Do not read it, print it, copy it, or send its values
   to any model or network service.
2. Use `.env.example` as the only list of required configuration keys.
3. Logs, errors, summaries, tests, and commit content must not contain raw API
   keys, database URLs, or passwords.
4. Validation errors may name a missing key, but must never echo a supplied
   value.
