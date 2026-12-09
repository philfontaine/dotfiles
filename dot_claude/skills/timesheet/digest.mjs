import fs from "node:fs";
import path from "node:path";
import os from "node:os";

const days = Number(process.argv[2] ?? 14);
const since = Date.now() - days * 86400000;
const transcriptsRoot = path.join(os.homedir(), ".claude", "projects");
const workRoots = ["tecnar", "playgrounds"].map((dir) => path.join(os.homedir(), "Dev", dir).toLowerCase());

const isWork = (cwd) => workRoots.some((root) => cwd.toLowerCase().startsWith(root));
const clip = (text, max) => (text.length > max ? text.slice(0, max) + "…" : text);
const oneLine = (text) => text.replace(/\s+/g, " ").trim();

function localDay(iso) {
  const d = new Date(iso);
  const pad = (n) => String(n).padStart(2, "0");
  const weekday = d.toLocaleDateString("en-US", { weekday: "short" });
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} (${weekday})`;
}

function textOf(content) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content) || content.some((block) => block.type === "tool_result")) return "";
  return content.filter((block) => block.type === "text").map((block) => block.text).join("\n");
}

function isTypedByUser(text) {
  return !/^(<|\[Request interrupted|\[Artifact comment sent to Claude\]|This session is being continued)/.test(text);
}

const entries = [];
for (const dir of fs.readdirSync(transcriptsRoot)) {
  for (const file of fs.readdirSync(path.join(transcriptsRoot, dir))) {
    const transcript = path.join(transcriptsRoot, dir, file);
    if (!file.endsWith(".jsonl") || fs.statSync(transcript).mtimeMs < since) continue;

    let title, cwd, branch;
    const byDay = new Map();
    for (const line of fs.readFileSync(transcript, "utf8").split("\n")) {
      let entry;
      try { entry = JSON.parse(line); } catch { continue; }
      if (entry.type === "custom-title") title = entry.customTitle ?? title;
      if (entry.isSidechain || !entry.timestamp || Date.parse(entry.timestamp) < since) continue;
      cwd ??= entry.cwd;
      if (entry.gitBranch && entry.gitBranch !== "HEAD") branch = entry.gitBranch;

      const day = localDay(entry.timestamp);
      const text = oneLine(textOf(entry.message?.content));
      if (!text) continue;
      if (entry.type === "user" && !entry.isMeta && isTypedByUser(text)) {
        if (!byDay.has(day)) byDay.set(day, { prompts: [], outcome: "" });
        byDay.get(day).prompts.push(clip(text, 400));
      } else if (entry.type === "assistant" && byDay.has(day)) {
        byDay.get(day).outcome = clip(text, 600);
      }
    }
    if (!cwd || !isWork(cwd)) continue;
    for (const [day, work] of byDay) entries.push({ day, title, cwd, branch, ...work });
  }
}

entries.sort((a, b) => a.day.localeCompare(b.day));
for (const e of entries) {
  console.log(`### ${e.day} | ${e.title ?? "(untitled)"} | ${e.cwd}${e.branch ? ` [${e.branch}]` : ""}`);
  for (const prompt of e.prompts) console.log(`- ${prompt}`);
  if (e.outcome) console.log(`> ${e.outcome}`);
  console.log();
}
