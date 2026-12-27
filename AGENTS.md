# front — competi.tion frontend

Vue 3 + Pinia + vue-router + Tailwind 4. Two looks (`src/router/index.ts`):
`CreatorLayout.vue` for the creator's page, `PublicLayout.vue` for the home page, joining, the participant's
page and 404. They share no visual components: see `.agents/skills/frontend/components.md`.

## Commands

| | |
| --- | --- |
| dev | `pnpm dev` → port 5175 (`strictPort`) |
| check | `pnpm build` / `pnpm type-check` |
| lint | `pnpm lint` (rewrites files) |
| format | `pnpm format` — run after every task |

There are no tests. **The port is fixed:** the server's CORS allows exactly
`http://localhost:5175`. If it is busy, free it — don't change it. Never stop or restart a dev
server the user started unless they ask.

## Git

Never stage files yourself. Ask the user to review and stage, then commit what they staged. Push
only when the user asks.

## Skills

ALWAYS check the relevant skill(s) before working on a task. Follow the documented conventions; if
the user asks for something inconsistent with them, point it out and ask whether to proceed — and
whether the decision should be recorded in the skills. Keep skills up to date with the code.

Skills live in `.agents/skills/` (read by Codex); `.claude/skills` is a symlink to it for Claude.
Paths in skills start from this repo's root.

## Writing skills

A skill holds what the code cannot tell a reader: rules, invariants, gotchas, decisions not yet
made, and the one-line reason an approach was dropped.

- **Point at the code, don't copy it.** `path` → `symbol`, no snippets or directory trees.
- **No hand-kept inventories.** Give the command that lists things.
- **No history.** State the rule as it stands; git history remembers the rest.
- **One home per fact.** Write a rule once, in the skill that owns it, and link to it elsewhere.
  This file carries only what every session needs.
- **Stay small.** `SKILL.md` indexes its reference files and carries the must-knows.
- **The description triggers the skill.** Lead with when to use it, in the words a task would use.

When a change makes a skill wrong, fix the skill in the same change.

## Comments

**Default to no comment.** Write one only when it carries a fact the code, names, types and file
cannot tell a competent reader. Never say what the code does, why an obvious choice was made, or
how a library behaves; never restate the diff or address a reviewer.

The bar: **something outside this file would have to change for the comment to become wrong** — a
constraint enforced elsewhere (a schema, another service), a library or browser bug worked around,
or a deliberate non-obvious choice someone would otherwise "fix". Use the fewest words that carry
it. Prefer a clearer name, a smaller function or a type over a comment.

Doc comments too: `/** … */` only when the signature leaves something open (a contract the
caller must uphold, a unit, a lifetime), never to paraphrase the name. When unsure, leave it out.

## Debugging

Never state a root cause without evidence. Verify (read the source, reproduce, check logs, the
console and network) first; if you can't verify quickly, ask the user instead of guessing.
