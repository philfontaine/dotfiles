---
name: domain-facts
description: Consult and maintain a project's DOMAIN-FACTS.md, the real-world facts its code can't tell you, such as physical constraints, how and where the product is used, and the reasons behind a value. Use before a design, UI or behavior decision that depends on such a fact, and whenever the user states one, explains why something in the domain is the way it is, or corrects an assumption you made about the domain.
argument-hint: "fact to record, or a topic to look up"
---

`DOMAIN-FACTS.md`, at the repo root (`git rev-parse --show-toplevel`), holds what is true about the world the software
runs in and that nobody could learn from the code.

`$ARGUMENTS` is either a fact to record or a topic to look up. A statement is a fact, and giving it counts as asking you to
record it. Anything else is a topic.

## Using the facts

List the headings first (`grep '^#' DOMAIN-FACTS.md`): each one states its fact, so they serve as the index. Then read
the entries that bear on what you're doing. If the file doesn't exist, no fact has been recorded yet.

- **A fact is a constraint on your design.** Say so when one rules out an option or shapes your choice.
- **Facts can be wrong or outdated.** When the user, the code or the hardware contradicts an entry, say so and ask which
  is right. Never silently pick one.
- **Don't fill a gap with a guess.** When a decision hangs on a fact that isn't recorded, ask the user.

## What belongs

Record a fact only if it passes all three:

1. **The code can't tell you.** If reading the code or its tests reveals it, leave it there.
2. **Not knowing it leads to a wrong decision.** Someone would plausibly design, change or "fix" something badly.
3. **It outlives the current task.** No bug status, plans or one-off circumstances.

Some things that pass the first test still belong elsewhere:

- What a term means goes in `GLOSSARY.md`, through the `domain-glossary` skill. If the statement couldn't change without the
  word meaning something else, it's a definition, not a fact.
- A choice between software options is a design decision. A reason the real world imposes, such as the physics behind a
  default value, is a fact.
- How the user wants you to work is an instruction for `CLAUDE.md` or `AGENTS.md`.

Never record something you inferred as a fact. Ask the user to confirm it first.

## Recording a fact

1. **Look for an existing entry** on the same subject. Revise it in place rather than adding a second one.
2. **Read [DOMAIN-FACTS-FORMAT.md](./DOMAIN-FACTS-FORMAT.md)**, which defines the structure and how to word an entry.
3. **Propose the exact entry and its group, and wait for a yes**, unless the user asked you to record it. Say so
   when the group is new. Don't interrupt the work for it: propose at the next natural pause, several facts together if
   there are several.
4. **Write it**, creating the file if this is its first fact.

Keep the user's meaning exactly. Hedges like "typically" are part of the fact, and an unclear explanation is a question
to ask, not something to smooth over.

If the fact came up during other work, it belongs in the same commit as that work.
