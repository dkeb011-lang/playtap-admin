# Agent Instructions

## Conversation Memory

For this project, keep a persistent written record of important conversations and work decisions.

Before starting new work:

1. Read `CONVERSATION_LOG.md` if it exists.
2. Read any task-specific notes such as `GIT_UPLOAD_NOTES.md`.
3. If the active chat history appears incomplete, use the log files to reconstruct the latest context.
4. Continue from the reconstructed context instead of asking the user to repeat everything, unless the log is insufficient or ambiguous.

During and after work:

1. Update `CONVERSATION_LOG.md` with concise notes about meaningful user requests, decisions, commands, files changed, and unresolved next steps.
2. Do not record secrets, tokens, passwords, private keys, or sensitive credentials.
3. Prefer short dated entries over long transcripts.
4. If a previous chat log was lost or compacted, explicitly note that the context was restored from `CONVERSATION_LOG.md`.

This project should treat `CONVERSATION_LOG.md` as the durable handoff file for future assistant sessions.
