---
name: release
description: Release the current repo - bump the version, update the changelog, commit, push, then tag the version and push the tag
argument-hint: "[major | minor | patch | <version>]"
allowed-tools: Bash(git status:*), Bash(git diff:*), Bash(git log:*), Bash(git describe:*), Bash(git tag:*), Bash(git fetch:*), Bash(git add:*), Bash(git commit:*), Bash(git push:*), Bash(git symbolic-ref:*), Bash(git rev-parse:*), Bash(gh run list:*), Bash(gh run watch:*), Bash(gh run view:*), Bash(gh release view:*)
disable-model-invocation: true
---

Pushing the tag usually triggers a release workflow that publishes the release, so stop at the first problem instead of
working around it.

1. **Check the repo state**
   - HEAD must be on a branch (`git symbolic-ref -q HEAD`). If it is detached, stop. Release from the current branch,
     never create or switch branches, and name the branch in your report.
   - `git fetch`, then stop if the branch is behind its upstream.
   - Note the other pending changes besides the version and changelog files. They are not part of the release: list
     them and ask whether to include them. Submodule pointers are the usual candidates.

2. **Run the pre-release checks** that the repo's `CLAUDE.md` or `README.md` asks for before a release, e.g. tests or
   lint. Stop if one fails.

3. **Find the version**
   - Find the file that holds the released version: usually `<Version>` in a `.csproj` or `Directory.Build.props`,
     sometimes `"version"` in a `package.json` or a `VERSION.txt`. It is the one whose value matches the latest tag
     (`git describe --tags --abbrev=0`). A `package.json` at `0.0.0`, or one that a build script fills in, is not it.
     If several files hold the version, they all change together.
   - If the repo documents its version format, follow it.
   - The new tag is the new version with the prefix of the existing tags, usually `v`.

4. **Bump the version** when the version file has no uncommitted change:
   - If `$ARGUMENTS` is `major`, `minor`, `patch` or a version, use it.
   - Otherwise, stop and ask with `AskUserQuestion`: major, minor, patch, or keep the current version. Show the
     resulting version in each option. Offer "keep the current version" only when no tag exists for it yet.
   - When the current version is a pre-release, e.g. `2.0.0-rc.1`, bump from its base version and say in the question
     that a next pre-release, e.g. `2.0.0-rc.2`, can be typed as Other.
   - When the version file already has an uncommitted change, that change is the new version: don't ask.
   - Stop if a tag already exists for the new version.

5. **Update the changelog**, if the repo has one (`CHANGELOG.md`, sometimes in a subfolder, or "release notes"):
   - If its uncommitted changes already add the new version, show that entry to the user and continue.
   - Otherwise, write the entry yourself from the commits since the latest tag (`git log <tag>..HEAD`). Follow the
     format of the existing entries: heading, date format, sections, tone, and whether they are written for end users or
     developers. Leave out commits that don't change the product, such as CI, refactors and docs. If an earlier entry
     already covers this version under a placeholder heading, e.g. `Unreleased`, turn it into this version.
   - Show the entry you wrote and ask the user to approve it before going on.

6. **Commit**: stage only the version files, the changelog and the changes the user chose to include, then commit with
   the message `release: <tag>`, e.g. `release: v2.33.0`.

7. **Push** the branch with `git push`.

8. **Tag** the commit with `git tag <tag>`, then push the tag with `git push origin <tag>`.

9. **Report** the version, the branch, the commit, the tag, and the changes left uncommitted, if any.

10. **Watch the release workflow**, if a workflow in `.github/workflows/` runs on pushed tags:
    - A run takes a few seconds to appear, so run the wait and the watch as one background command, which notifies you
      when it ends:

      ```bash
      for i in $(seq 30); do
        ids=$(gh run list --branch <tag> --event push --json databaseId -q '.[].databaseId')
        [ -n "$ids" ] && break
        sleep 5
      done
      [ -n "$ids" ] || { echo "No workflow run started for <tag>."; exit 1; }
      for id in $ids; do gh run watch "$id" --exit-status --compact --interval 30; done
      ```

    - Tell the user the workflow is running, with its URL (`gh run list --branch <tag> --json url`), and end your turn
      instead of waiting.
    - When it ends, report its result with its URL. On success, add the release URL
      (`gh release view <tag> --json url -q .url`) and whether it is a pre-release. On failure, name the failed job and
      step and quote the relevant lines of `gh run view <id> --log-failed`. Don't retry the run or move the tag: the
      user decides how to fix it.
