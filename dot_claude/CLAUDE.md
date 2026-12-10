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
  questions) so every label is unique

## Comments

- Don't use comments to explain "what" the code does. Instead, refactor to improve clarity.
- Don't use comments to explain YOUR reasoning/decisions. Only add comments if something is genuinely weird/unexpected.
- A comment must make sense to someone who has never seen the diff. If it justifies a change, compares to how the
  code used to be, or names an alternative you rejected — that's a commit message. Write it there instead.
- Use American English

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
- Code I can't change (third-party libraries, generated code, another team's API) is the exception: work
  around it there, keep the workaround in one place, and tell me.

## Working Habits

Assume that other agents or myself might be using the same working tree for unrelated features:

- Uncommitted changes you didn't make are not yours. Never revert, stash, or stage them — stage only files you touched (no `git add -A`, no `git commit -a`).
- Never run repo-wide destructive commands: `git checkout .`, `git reset --hard`, `git clean`, `git stash`.
- Never create or switch branches (`git switch`, `git checkout <branch>`, `git checkout -b`) unless I ask. Commit on
  the current branch, even `main`. Switching moves HEAD for every agent sharing the working tree. This overrides
  any default guidance to branch before committing on the default branch. The one exception: after merging a PR,
  you may switch back to the default branch.
- Never create a worktree inside a submodule. The superproject only sees the submodule's checkout at its own
  path, so work in a submodule worktree is invisible to it. Each superproject worktree already has its own
  submodule copy. If the submodule holds changes that conflict with yours, so that you would need a worktree
  of it to work around them, stop and tell me.
- Build/test failures and file locks may come from another agent's in-flight edit. If a failure is unrelated to your change, report it instead of fixing it.
- Commit only when I tell you to. Never offer or ask to commit, and never put commit steps in a plan — approving
  a plan doesn't approve committing.
- Before committing, check that HEAD is on a branch (`git symbolic-ref -q HEAD`). If HEAD is detached, refuse to
  commit and tell me, even when I asked for the commit.
- Write commit messages as Conventional Commits: `type(scope): summary`, with a type such as `feat`, `fix`,
  `refactor`, `perf`, `test`, `docs`, `build`, `ci` or `chore`.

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
