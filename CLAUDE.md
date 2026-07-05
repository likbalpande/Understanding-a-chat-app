# Understanding a Chat App

A **learning project**: build a chat app incrementally across `app-#/` folders,
each adding one real-time technique. Stack: **Node.js + Express** (backend),
**React** (frontend).

## Source of truth
Read **`project-info.txt`** for the full spec — shared conventions and what each
`app-#` must do. In short:

- **Data:** in-memory object as the "database" (table name → array of rows),
  cleared every 1 hour after server start.
- **Backend:** MVC under `src/` (`apps/<name>/{dto,routes,controllers,service}`,
  `middlewares/`, `database/`, `utils/`, `server.js`). DTOs use zod. No separate DAL.
- **Progression:** app-1 polling → app-2 SSE → app-3 WebSockets → app-4 WS auth
  → app-5 active-users list → app-6 multiple chat groups.
- Keep everything **basic and clean — do not over-engineer.**
- **Shared config:** one common `.env` and `.gitignore` at the repo root (not
  per-folder). Backends load the root `.env`; frontends point Vite `envDir` there.
- **Code style:** always use **semicolons** in JavaScript.
- **Ports:** per app, frontend runs at `500#` and backend at `700#` (e.g. app-1
  → frontend `5001`, backend `7001`). Baked into each app's code as defaults.

## Rules
- **Never `git add`, `git commit`, or `git push`.** Leave all version control to me.
- **Always ask clarifying questions before making any updates.** Discuss the
  approach first; do not implement anything unprompted.
- **Log my messages to `chat-logs.txt`.** Append every message I send you (in
  order, numbered, newest at the bottom) to `chat-logs.txt` as you handle it.
