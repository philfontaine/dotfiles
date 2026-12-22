# DOMAIN-FACTS.md Format

`DOMAIN-FACTS.md` holds the real-world facts a project depends on, organized into groups. It sits at the repo root.

## Structure

```md
# Domain Facts

{One or two sentences: which domain or product these facts are about.}

## Station

### Stations typically have no keyboard or mouse

There are USB ports to plug one in if needed.

Source: Jane Doe, 2026-03-14

## {Group Name}

### {The fact, as a short statement}

{One to three sentences: the reason, the limits, the exceptions.}

Source: {who or what vouches for it}, {YYYY-MM-DD}
```

## Rules

- **Groups (`##`) are areas of the domain**, not layers of the code. Reuse the group names of `GLOSSARY.md` when they
  fit, and its terms everywhere.
- **The heading states the fact**, not its topic: "Stations typically have no keyboard or mouse", not "Input devices".
- **The body is one to three sentences** with what the heading can't hold: the reason, the limits, the exceptions, and
  why the obvious alternative fails. Leave out what follows from the fact for the software, since that changes with the design.
- **The source is who or what vouches for it**, a person, a standard or a measurement, with the date it was last confirmed.
