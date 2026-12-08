---
name: handoff
description: Write a handoff prompt for another agent to pick up the current work. Use whenever the user asks to create, write or make a handoff.
argument-hint: "What will the next session be used for?"
---

Write a handoff prompt so another highly capable, trusted agent can continue the work from this conversation.
Publish it as an artifact and give the user its link.

Write it as a brief to a peer: the goal, where the work stands, the decisions made and why, and what is left. Don't
be overly defensive. Trust the agent to read the code, make judgment calls and find its way, so leave out
step-by-step instructions, guardrails and warnings against obvious mistakes.

If the user passed arguments, treat them as a description of what the next session will focus on and tailor the
prompt accordingly.
