<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Database Types

Derive database types from the Drizzle Schema - never hand-write custom or partial shapes for table rows. Export `typeof table.$inferSelect` (and `$inferInsert` when needed) from `lib/schema.ts` and import it. When a consumer needs only some columns narrow with `Pick<Row,...>` / `Omit<Row,...>` rather than redeclaring a literal type. Don't add an insert type where `db.insert(...).values()` already enforces the shape.

# JSX Text Encoding

Never write bare `'` or `"` characters inside JSX markup — they trigger the `react/no-unescaped-entities` lint error. Always use the corresponding HTML entity instead:

| Character | Use instead |
| --------- | ----------- |
| `'`       | `&apos;`    |
| `"`       | `&quot;`    |
| `>`       | `&gt;`      |
| `{`       | `&#123;`    |

This applies to all `.tsx` and `.jsx` files. JavaScript expressions inside `{}` are unaffected.

# ReactFlow

Before writing **any** ReactFlow code (components, hooks, utilities, types, or configuration), you MUST fetch the latest API reference by reading `https://reactflow.dev/llms.txt`. Do **not** rely on training-data knowledge of ReactFlow — APIs, prop names, and import paths change between versions. Use the fetched documentation as the authoritative source for all ReactFlow usage in this project.

<!-- TRIGGER.DEV SKILLS START -->

## Trigger.dev agent skills

This project has Trigger.dev agent skills installed in `.agents/skills/`. Before writing or changing Trigger.dev code (background tasks, scheduled tasks, realtime, or chat.agent AI agents), load the most relevant skill: `trigger-authoring-chat-agent`, `trigger-authoring-tasks`, `trigger-chat-agent-advanced`, `trigger-cost-savings`, `trigger-getting-started`, `trigger-realtime-and-frontend`.
<!-- TRIGGER.DEV SKILLS END -->
