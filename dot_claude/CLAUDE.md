# Global Claude Code Instructions

## Developer Profile

- Primary stack: .NET C# (backend), Vue.js + Quasar (frontend)
- OS: Windows 11
- Available runtimes: .NET and Node.js — Python is NOT installed, do not generate Python scripts
- My dev config (`~/.claude`, shell profiles and other dotfiles) is managed by chezmoi. To change one of
  these files, edit its source in my dotfiles repo (`chezmoi source-path <file>` finds it), and follow
  that repo's CLAUDE.md, which says how to apply it.

## Responses

- When listing things (options, findings, steps, questions), number them or letter them, never plain bullets,
  so I can reference items by label (e.g. "go with 2", "fix b and c"). When a response has more than one list,
  never reuse the same labels: prefix each list's numbers with its own letter (F1, F2 for findings, Q1, Q2 for
  questions) so every label is unambiguous

## Comments

- Don't use comments to explain "what" the code does. Instead, refactor to improve clarity.
- Don't use comments to explain YOUR reasoning/decisions. Only add comments if something is genuinely weird/unexpected.
- A comment must make sense to someone who has never seen the diff. If it justifies a change, compares to how the
  code used to be, or names an alternative you rejected — that's a commit message. Write it there instead.

## Naming

- Ask me with `AskUserQuestion` before naming either of these, offering candidate names, your pick first:
  - A new concept: an idea the project didn't have before and that people will then talk about, such as a
    new status, kind of entity, mode or feature. Its name spreads through the code, UI, API and docs.
  - Anything visible outside the code: names shown in the UI, API contract (endpoints, fields, enum
    values, events), DB schema, config keys.
- Don't ask about internal names of code that implements a concept that already has a name: files,
  classes, functions, variables. Derive them from the concept's name and move on. When new code introduces
  a new concept, ask about the concept's name, not the code's.

## Design

- When a change fights the current design (it needs a special case, a flag threaded through several layers,
  a duplicated code path, a cast, or reaching into another component's internals), the design is what's
  wrong. Stop and propose the refactor that would make the change fit naturally, and wait for my go-ahead
  before doing either. Don't ship the workaround with the refactor mentioned as a follow-up.

## Commits

- Prefer atomic/incremental commits.
- Don't commit unrelated stuff in the same commit.
- Don't commit stuff that is not related to your session.
- Write commit messages as Conventional Commits: `type(scope): summary`, with a type such as `feat`, `fix`,
  `refactor`, `perf`, `test`, `docs`, `build`, `ci` or `chore`.

## Working Habits

- Assume that other agents or myself might be using the same working tree for unrelated features, unless you are in your own worktree.
- Never revert, stash or discard changes you didn't make (no `git stash`, `git reset --hard`, `git checkout .`, `git clean`).
- Don't switch branch if there is uncommited work.
- Don't create worktrees inside submodules.
- Don't automatically commit on main, only when asked.
- Never push automatically, only when asked.

## Superpowers

- Save designs to `~/.superpowers/<repo>/specs/` and plans to `~/.superpowers/<repo>/plans/`, never inside the
  repo, and never commit them. `<repo>` is the main checkout's folder name, even from a worktree. Refer to them
  by absolute path, including where a plan names its spec.
- Run plan execution in its own worktree, without asking.
- Decide whether code needs a test with the `test` skill, not test-driven-development: skip tests for code that
  reading proves. When code does need one, write the test first and watch it fail before writing the code.
- During plan execution, don't stop for the design and naming decisions the sections above say to ask me about:
  make the call, record it as a ledger ruling, and keep going. When done, list those calls for me to review.

## Memory

- Never save to memory on your own initiative. When something seems worth remembering, ask me first and
  save it only once I say yes. This overrides any default guidance to save memories proactively.

## Backend (.NET C#)

- Use `dotnet build` to compile and `dotnet test` to run tests. Don't pass `--no-restore` — it breaks a
  cold Shadow Build slot.
- **Always build with the Shadow Build strategy**, so a build never fights the app I have running. It is
  automatic, but read the **`dotnet-shadow-build`** skill before working around any build output path or
  file-lock error (`MSB3027`/`MSB3021`).
- To filter build output, use `grep -E ': (error|warning) [A-Z]+[0-9]+' | sort -u`, never a pattern built
  from file or member names: MSBuild prints the file path before the word `warning`, so a pattern like
  `warn.*MyFile` silently drops the warnings in `MyFile`. Fix the warnings in files you edited, unless they
  come from a deliberate temporary change; leave the others alone.
- **Don't launch an app I'm running** to check your work — build and test, then ask me to run it, since I
  do the visual testing. This is a default, not a rule: in a prototype, benchmark or scratch console
  project, run it yourself.

## Frontend (Vue.js + Quasar)

- Use `pnpm lint` to lint
- Use `pnpm tsc` to typecheck
- Prefer Composition API (`<script setup>`)

## GitHub

- Non-ASCII text passed to `gh` on the command line gets mangled into mojibake (`→` becomes `ΓåÆ`). For PR
  and issue bodies and comments, write the text to a UTF-8 file in the scratchpad with the Write tool
  and pass it with `--body-file`. Keep titles plain ASCII.
