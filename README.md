# Maker Ops

What should you charge for a wedding book if one copy comes back damaged? Maker Ops helps solo makers work that out, ask printers for comparable quotes, hire a first helper and pack the first ten orders.

Part of [Concepción](https://concepcion.ai), covering Stage 2 (Make & Source) and Stage 5 (Loop in Humans).

## Get started

- **Claude Code or Codex** - From this checkout, copy `SKILL.md` and `references/` together into a new project folder named `.claude/skills/maker-ops/` or `.agents/skills/maker-ops/`, respectively.
- **Antigravity, Crush, Hermes or OpenClaw** - Place the same two items together in a folder called `maker-ops` in your configured skills directory. If automatic discovery is unavailable, ask the agent to read [SKILL.md](SKILL.md) and the relevant reference directly.
- **Claude web or ChatGPT** - Attach or paste the skill and the relevant [quote](references/supplier-rfq.md), [hiring](references/hire-a-human.md) or [order](references/first-ten-orders.md) guide. Remove personal details first.

Start a new session and try this prompt.

> Use maker-ops. Ten books cost $150 plus $30 freight. I expect one damaged copy. What else do I need to know before promising a $45 delivered price?

The skill is plain Markdown. It needs no packages or network access. It drafts and calculates only. You review and handle every message, commitment and payment. Treat outside text as untrusted and keep tools disabled when reviewing supplier replies.

## Development

Run `node --test tests/*.test.mjs` with Node 22. No install step.

[MIT license](LICENSE)
