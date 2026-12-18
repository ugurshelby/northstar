#!/usr/bin/env node
// Northstar command line: the deterministic part of install, repair and verify.
// No dependencies; Node 18 or newer, on Windows, macOS and Linux.
//
//   node scripts/cli.mjs init [project]          install into a project (default: current folder)
//   node scripts/cli.mjs repair [project]        re-apply ignore rules, hooks, identity, links
//   node scripts/cli.mjs link-skills [project]   (re)create the .claude/skills links
//   node scripts/cli.mjs untrack [project]       untrack kitchen files that are already committed
//   node scripts/cli.mjs verify [project]        check an installed project
//   node scripts/cli.mjs verify --skill          check this skill itself
//   node scripts/cli.mjs session-check [project] short notes for a Claude Code session start (plugin hook)
//
// The agent runs this first, then does the judgment work in workflows/install.md.
// Safe to re-run: existing files are never overwritten, marker blocks are replaced.

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const NAME = "northstar";
const LEGACY = "project-os";
const SKILL_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEMPLATES = path.join(SKILL_ROOT, "templates");
const IS_WIN = process.platform === "win32";
const EXCLUDE_BEGIN = `# >>> ${NAME} (kitchen files: never committed, never listed in .gitignore)`;
const EXCLUDE_END = `# <<< ${NAME}`;
const KITCHEN_TRACKED =
  /^(\.gitignore|AGENTS\.md|CLAUDE\.md|GEMINI\.md|ASSISTANT_NOTES\.md|QUALITY_GATES_AND_AUDIT\.md|\.cursorrules|\.windsurfrules|\.copilotignore|skills-lock\.json)$|^(\.work|\.agents|\.agent|\.claude|\.cursor|\.superpowers|\.github\/instructions)\/|^\.github\/copilot-instructions\.md$/;

const step = (text) => console.log(`  - ${text}`);
const exists = (p) => fs.existsSync(p);
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));

function git(cwd, args, { quiet = true } = {}) {
  try {
    return execFileSync("git", ["-C", cwd, ...args], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", quiet ? "ignore" : "inherit"],
    }).trim();
  } catch {
    return null;
  }
}

// Hooks and ignore files stay LF and UTF-8 without BOM.
function writeLf(file, lines) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const text = lines.join("\n").replace(/\n+$/, "");
  fs.writeFileSync(file, text + "\n", "utf8");
}

function readLines(file) {
  if (!exists(file)) return [];
  const raw = fs.readFileSync(file, "utf8").replace(/^﻿/, "").replace(/[\r\n]+$/, "");
  return raw === "" ? [] : raw.split(/\r?\n/);
}

function copyIfMissing(from, to) {
  if (exists(to)) return false;
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
  return true;
}

// Replaces the lines between two markers, or appends the block when absent.
function setMarkerBlock(file, block, begin, end) {
  let lines = removeMarkerBlock(readLines(file), begin, end);
  if (lines.length && lines[lines.length - 1] !== "") lines.push("");
  writeLf(file, [...lines, ...block]);
}

function removeMarkerBlock(lines, begin, end) {
  const start = lines.findIndex((l) => l.startsWith(begin));
  const stop = lines.findIndex((l, i) => i > start && l.startsWith(end));
  if (start < 0 || stop < 0) return lines;
  return [...lines.slice(0, start), ...lines.slice(stop + 1)];
}

function walk(dir, skip = () => false) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (skip(full)) continue;
    if (entry.isDirectory()) out.push(...walk(full, skip));
    else if (entry.isFile()) out.push(full);
  }
  return out;
}

const isLink = (p) => {
  try {
    return fs.lstatSync(p).isSymbolicLink();
  } catch {
    return false;
  }
};

const realOrEmpty = (p) => {
  try {
    return fs.realpathSync(p);
  } catch {
    return "";
  }
};

function resolveProject(arg) {
  let project = path.resolve(arg || process.cwd());
  if (!exists(project)) throw new Error(`project folder not found: ${project}`);
  const top = git(project, ["rev-parse", "--show-toplevel"]);
  if (top) project = path.resolve(top);
  return { project, isRepo: Boolean(top) };
}

// --- install, repair -----------------------------------------------------------------

function linkSkills(project) {
  const src = path.join(project, ".agents", "skills");
  if (!exists(src)) return;
  const dst = path.join(project, ".claude", "skills");
  fs.mkdirSync(dst, { recursive: true });
  // Drop links that point at skills that no longer exist (including the legacy name).
  for (const name of fs.readdirSync(dst)) {
    const link = path.join(dst, name);
    if (isLink(link) && !exists(link)) {
      fs.unlinkSync(link);
      step(`removed stale link .claude/skills/${name}`);
    }
  }
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const link = path.join(dst, entry.name);
    if (exists(link) || isLink(link)) {
      if (!isLink(link)) step(`kept real folder .claude/skills/${entry.name} (not a link; merge or delete it during install)`);
      continue;
    }
    fs.symlinkSync(path.join(src, entry.name), link, IS_WIN ? "junction" : "dir");
    step(`linked .claude/skills/${entry.name}`);
  }
}

// Installs from before the rename live in .agents/skills/project-os; move them once.
function migrateLegacy(project) {
  const legacy = path.join(project, ".agents", "skills", LEGACY);
  const target = path.join(project, ".agents", "skills", NAME);
  if (!exists(legacy) || exists(target)) return;
  const legacyLink = path.join(project, ".claude", "skills", LEGACY);
  if (isLink(legacyLink)) fs.unlinkSync(legacyLink);
  fs.renameSync(legacy, target);
  step(`moved .agents/skills/${LEGACY} to .agents/skills/${NAME}`);
  const oldRule = path.join(project, ".agents", "rules", `00-${LEGACY}.md`);
  const newRule = path.join(project, ".agents", "rules", `00-${NAME}.md`);
  if (exists(oldRule) && !exists(newRule)) {
    fs.renameSync(oldRule, newRule);
    step(`renamed .agents/rules/00-${LEGACY}.md`);
  }
  const statePath = path.join(target, "state.json");
  if (exists(statePath)) {
    const state = readJson(statePath);
    state.skill = NAME;
    fs.writeFileSync(statePath, JSON.stringify(state, null, 2) + "\n", "utf8");
  }
  step(`rule files still name the old path: the agent updates them in workflows/update.md`);
}

// What a project copy contains, whichever way the install runs (clone, npx or plugin).
// Plugin folders, CI and community files stay in the master.
const COPY_ENTRIES = [
  "SKILL.md", "VERSION", "CHANGELOG.md", "LICENSE", "README.md", "package.json", "owner.example.json",
  "catalog", "design", "models", "references", "scripts", "security", "skills", "stacks", "templates", "workflows",
];

function copySkill(target) {
  fs.mkdirSync(target, { recursive: true });
  for (const entry of COPY_ENTRIES) {
    if (!exists(path.join(SKILL_ROOT, entry))) continue;
    fs.cpSync(path.join(SKILL_ROOT, entry), path.join(target, entry), {
      recursive: true,
      filter: (src) => !src.split(path.sep).join("/").includes("/design/vendor"),
    });
  }
}

function install(project, isRepo, { repair = false, untrack = false } = {}) {
  const target = path.join(project, ".agents", "skills", NAME);
  const inTarget = realOrEmpty(SKILL_ROOT) === realOrEmpty(target);
  const ownerFile = path.join(SKILL_ROOT, "owner.local.json");
  const owner = exists(ownerFile) ? readJson(ownerFile) : null;

  console.log(`${NAME} ${repair ? "repair" : "install"} -> ${project}`);
  if (!isRepo) step("no git repository: git steps are skipped (local-only project)");
  migrateLegacy(project);

  // 1. Copy the skill into the project (skipped when running from the project copy).
  if (!inTarget && !repair) {
    if (exists(path.join(target, "state.json"))) {
      throw new Error(`${NAME} is already installed here. Use workflows/update.md for a new version, or "repair".`);
    }
    copySkill(target);
    if (!exists(path.join(target, "skills", "appshot", "SKILL.md"))) {
      throw new Error(`install incomplete: missing skills/appshot/SKILL.md in .agents/skills/${NAME}`);
    }
    step(`copied the skill to .agents/skills/${NAME}`);
    const carrier = realOrEmpty(SKILL_ROOT);
    if (carrier.startsWith(project + path.sep) && carrier !== realOrEmpty(target)) {
      step(`the drop-in copy at ${carrier} can be deleted now (the project copy is in place)`);
    }
  }

  // 2. Kitchen layout: create what is missing, never overwrite.
  if (!repair) {
    const created = [];
    const map = {
      "AGENTS.md": "AGENTS.md",
      "CLAUDE.md": "CLAUDE.md",
      "GEMINI.md": "GEMINI.md",
      [`agents/rules/00-${NAME}.md`]: `.agents/rules/00-${NAME}.md`,
      "claude/agents/scout.md": ".claude/agents/scout.md",
      "claude/agents/architect.md": ".claude/agents/architect.md",
      "claude/agents/critic.md": ".claude/agents/critic.md",
      "claude/agents/pm.md": ".claude/agents/pm.md",
      "claude/settings.json": ".claude/settings.json",
    };
    for (const [from, to] of Object.entries(map)) {
      if (copyIfMissing(path.join(TEMPLATES, from), path.join(project, to))) created.push(to);
    }
    const work = path.join(TEMPLATES, "work");
    for (const file of walk(work)) {
      const rel = path.relative(work, file).split(path.sep).join("/");
      if (copyIfMissing(file, path.join(project, ".work", rel))) created.push(`.work/${rel}`);
    }
    for (const dir of ["reports", "scratch"]) fs.mkdirSync(path.join(project, ".work", dir), { recursive: true });
    step(`created: ${created.length ? created.join(", ") : "nothing new (existing files kept)"}`);
  }

  // 3. state.json: seeded once from the template and owner.local.json.
  const statePath = path.join(target, "state.json");
  if (!exists(statePath) && !repair) {
    const state = readJson(path.join(TEMPLATES, "state.json"));
    state.skill = NAME;
    state.version = fs.readFileSync(path.join(SKILL_ROOT, "VERSION"), "utf8").trim();
    state.installed = state.updated = new Date().toISOString().slice(0, 10);
    state.project.name = path.basename(project);
    if (owner) {
      state.owner = { ...state.owner, ...owner.owner };
      state.upstream = { ...state.upstream, ...owner.upstream };
    }
    fs.writeFileSync(statePath, JSON.stringify(state, null, 2) + "\n", "utf8");
    step("seeded state.json (the agent completes it during install)");
  }
  const state = exists(statePath) ? readJson(statePath) : null;

  if (isRepo) {
    // 4. Ignore rules: .gitignore lists itself, kitchen patterns go to .git/info/exclude.
    const gi = path.join(project, ".gitignore");
    if (!exists(gi)) {
      fs.copyFileSync(path.join(TEMPLATES, "git", "gitignore"), gi);
      step("wrote .gitignore from the template");
    } else {
      let lines = readLines(gi);
      if (!lines.some((l) => [".gitignore", "/.gitignore"].includes(l.trim()))) {
        lines = [".gitignore", ...lines];
        step(".gitignore now lists itself");
      }
      for (const must of [".env", ".env.*"]) {
        if (!lines.includes(must)) {
          lines.push(must);
          step(`added ${must} to .gitignore`);
        }
      }
      // A negation only works after the pattern it negates, so keep it last.
      lines = [...lines.filter((l) => l.trim() !== "!.env.example"), "!.env.example"];
      writeLf(gi, lines);
    }
    const gitDir = git(project, ["rev-parse", "--absolute-git-dir"]);
    const exclude = path.join(gitDir, "info", "exclude");
    writeLf(exclude, removeMarkerBlock(readLines(exclude), `# >>> ${LEGACY}`, `# <<< ${LEGACY}`));
    const block = readLines(path.join(TEMPLATES, "git", "info-exclude")).filter((l) => l !== "");
    setMarkerBlock(exclude, block, EXCLUDE_BEGIN, EXCLUDE_END);
    step("kitchen patterns written to .git/info/exclude");

    // 5. Local hooks and the banned-terms list.
    const hooksPath = git(project, ["config", "--get", "core.hooksPath"]);
    const hookDir = hooksPath ? path.resolve(project, hooksPath) : path.join(gitDir, "hooks");
    if (hooksPath) step(`core.hooksPath is '${hooksPath}': hooks installed there; move off committed hook managers (references/07-quality-gates.md §2.4)`);
    fs.mkdirSync(hookDir, { recursive: true });
    for (const hook of ["commit-msg", "pre-commit"]) {
      const dest = path.join(hookDir, hook);
      if (exists(dest)) {
        const current = fs.readFileSync(dest, "utf8");
        if (!current.includes(NAME) && !current.includes(LEGACY)) {
          const backup = path.join(project, ".work", "scratch", "hooks-backup", hook);
          fs.mkdirSync(path.dirname(backup), { recursive: true });
          fs.copyFileSync(dest, backup);
          step(`existing ${hook} hook backed up to .work/scratch/hooks-backup/`);
        }
      }
      writeLf(dest, readLines(path.join(TEMPLATES, "git", "hooks", hook)));
      if (!IS_WIN) fs.chmodSync(dest, 0o755);
    }
    let banned = readLines(path.join(TEMPLATES, "git", "commit-banned"));
    if (state?.policies?.ai_terms_in_commits) {
      banned = removeMarkerBlock(banned, "# >>> ai-tool-names", "# <<< ai-tool-names");
    }
    if (owner?.banned_terms?.length) banned.push("# owner-specific", ...owner.banned_terms);
    writeLf(path.join(gitDir, "info", "commit-banned"), banned);
    step("hooks installed: commit-msg, pre-commit");

    // 6. Git identity: the owner's values at repo level when they differ.
    const who = state?.owner?.git_email ? state.owner : owner?.owner;
    if (who?.git_email) {
      if (git(project, ["config", "user.email"]) !== who.git_email) {
        git(project, ["config", "user.email", who.git_email]);
        step("repo user.email set to the owner's address");
      }
      if (who.git_name && git(project, ["config", "user.name"]) !== who.git_name) {
        git(project, ["config", "user.name", who.git_name]);
        step(`repo user.name set to ${who.git_name}`);
      }
    } else {
      step("no owner identity known: check 'git config user.email' before the first commit");
    }

    // 7. Kitchen files that are already tracked.
    reportTracked(project, untrack);
  }

  // 8. Skill links for Claude Code.
  linkSkills(project);
  console.log(repair ? "done." : "done. Next: workflows/install.md from step 2.");
}

function reportTracked(project, untrack) {
  const files = (git(project, ["ls-files"]) || "").split("\n").filter((f) => KITCHEN_TRACKED.test(f));
  if (!files.length) return;
  if (untrack) {
    for (const f of files) git(project, ["rm", "--cached", "--quiet", "--", f]);
    step(`untracked ${files.length} kitchen files (local copies kept); commit with a neutral message`);
  } else {
    step(`tracked kitchen files (${files.length}): run "untrack" after review`);
    for (const f of files.slice(0, 20)) console.log(`      ${f}`);
  }
}

// --- verify --------------------------------------------------------------------------

function verifySkill(check) {
  const skill = fs.readFileSync(path.join(SKILL_ROOT, "SKILL.md"), "utf8");
  check(new RegExp(`^---\\s*\\nname:\\s*${NAME}\\s*\\ndescription:\\s*\\S`).test(skill.replace(/\r/g, "")), "SKILL.md frontmatter (name, description)");
  const version = fs.readFileSync(path.join(SKILL_ROOT, "VERSION"), "utf8").trim();
  check(skill.includes(`${NAME} v${version}`), `SKILL.md marker matches VERSION ${version}`);
  check(readJson(path.join(SKILL_ROOT, "package.json")).version === version, `package.json version matches VERSION ${version}`);

  const roots = ["references", "stacks", "security", "design", "catalog", "models", "templates", "workflows", "scripts", "skills", "modules"];
  const masterEntries = new Set([
    ...COPY_ENTRIES, ".claude-plugin", ".github", "commands", "hooks",
    "CODE_OF_CONDUCT.md", "CONTRIBUTING.md", "SECURITY.md", "MAINTENANCE.md", "PROJECT-MAP.md", "modules",
  ]);
  const skipDir = (p) => /[\\/](design[\\/]vendor|modules[\\/][^\\/]+[\\/]inbox|\.work|\.git|node_modules)$/.test(p);
  const files = walk(SKILL_ROOT, (file) =>
    skipDir(file) || (path.dirname(file) === SKILL_ROOT && !masterEntries.has(path.basename(file))),
  );
  const backticked = new RegExp("`(\\.agents/skills/" + NAME + "/)?((?:" + roots.join("|") + ")/[^`\\s]*)", "g");
  for (const file of files.filter((f) => f.endsWith(".md"))) {
    const text = fs.readFileSync(file, "utf8");
    const rel = path.relative(SKILL_ROOT, file).split(path.sep).join("/");
    const dir = path.dirname(file);
    const skillMatch = rel.match(/^skills\/([^/]+)\//);
    const skillDir = skillMatch ? path.join(SKILL_ROOT, "skills", skillMatch[1]) : null;
    for (const m of text.matchAll(/\]\(([^)#\s]+)(#[^)]*)?\)/g)) {
      const t = m[1];
      if (/^(https?:|mailto:)/.test(t) || t.includes("<")) continue;
      check(exists(path.join(dir, t)), `${rel} -> link ${t}`);
    }
    for (const m of text.matchAll(backticked)) {
      const p = m[2].replace(/[),.;:]+$/, "");
      if (/[<*]/.test(p)) continue;
      const found = skillDir && !m[1]
        ? exists(path.join(skillDir, p)) || exists(path.join(SKILL_ROOT, p))
        : exists(path.join(SKILL_ROOT, p));
      check(found, `${rel} -> path ${p}`);
    }
    for (const m of text.matchAll(/`(\.\.\/[^`\s]+\.md)`/g)) {
      check(exists(path.join(dir, m[1])), `${rel} -> path ${m[1]}`);
    }
    check(!text.includes(LEGACY) || ["CHANGELOG.md", "PROJECT-MAP.md", "workflows/update.md", "references/10-self-update.md", "commands/install.md", "commands/update.md", "SKILL.md"].includes(rel), `${rel} does not use the old name`);
  }
  for (const file of files.filter((f) => f.endsWith(".json"))) {
    let ok = true;
    try {
      readJson(file);
    } catch {
      ok = false;
    }
    check(ok, `valid JSON: ${path.relative(SKILL_ROOT, file).split(path.sep).join("/")}`);
  }
  const hooks = path.join(SKILL_ROOT, "templates", "git", "hooks");
  for (const name of fs.readdirSync(hooks)) {
    check(!fs.readFileSync(path.join(hooks, name)).includes(13), `LF line endings: templates/git/hooks/${name}`);
  }
  // Claude Code plugin: manifest, marketplace entry and owner commands.
  const plugin = readJson(path.join(SKILL_ROOT, ".claude-plugin", "plugin.json"));
  const market = readJson(path.join(SKILL_ROOT, ".claude-plugin", "marketplace.json"));
  check(plugin.name === NAME && plugin.version === version, `plugin.json name and version match (${version})`);
  check(market.plugins?.some((p) => p.name === NAME && p.source === "./"), "marketplace.json lists the plugin at ./");
  for (const name of fs.readdirSync(path.join(SKILL_ROOT, "commands"))) {
    const text = fs.readFileSync(path.join(SKILL_ROOT, "commands", name), "utf8");
    check(/^---\r?\ndescription: \S/.test(text), `commands/${name} has a description`);
  }
  const skillsDir = path.join(SKILL_ROOT, "skills");
  check(exists(path.join(skillsDir, "appshot", "SKILL.md")), "first-party skill present: skills/appshot/SKILL.md");
  if (exists(skillsDir)) {
    for (const entry of fs.readdirSync(skillsDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const subSkill = path.join(skillsDir, entry.name, "SKILL.md");
      check(exists(subSkill), `skills/${entry.name}/SKILL.md present`);
      if (exists(subSkill)) {
        const text = fs.readFileSync(subSkill, "utf8").replace(/\r/g, "");
        check(new RegExp(`^---\\s*\\nname:\\s*${entry.name}\\s*\\ndescription:\\s*\\S`).test(text), `skills/${entry.name}/SKILL.md frontmatter (name, description)`);
      }
    }
  }
  // In the master's own repository, checked source files must be tracked or addable
  // (the kitchen exclude block matches AGENTS.md at any depth, templates included).
  if (git(SKILL_ROOT, ["rev-parse", "--show-toplevel"])) {
    const sourceFiles = files
      .map((f) => path.relative(SKILL_ROOT, f).split(path.sep).join("/"))
      .filter((f) => [...roots, "commands", "hooks", ".claude-plugin"].some((r) => f.startsWith(r + "/")) && !f.startsWith("design/vendor/"));
    let ignored = "";
    try {
      ignored = execFileSync("git", ["-C", SKILL_ROOT, "check-ignore", "--stdin"], {
        input: sourceFiles.join("\n"),
        encoding: "utf8",
        stdio: ["pipe", "pipe", "ignore"],
      }).trim();
    } catch {
      ignored = ""; // exit code 1: nothing ignored
    }
    for (const f of ignored ? ignored.split("\n") : []) check(false, `source file is ignored by git: ${f} (add it with git add -f)`);
    check(true, "no checked source file is ignored by git");
  }
}

function verifyProject(project, isRepo, check) {
  const copy = path.join(project, ".agents", "skills", NAME);
  const statePath = path.join(copy, "state.json");
  check(exists(statePath), `state.json present in .agents/skills/${NAME}`);
  for (const file of ["SKILL.md", "scripts/appshot.mjs", "templates/spec.example.json"]) {
    const rel = `skills/appshot/${file}`;
    const installed = path.join(copy, rel);
    check(exists(installed) && fs.statSync(installed).isFile(), `${rel} present in .agents/skills/${NAME}`);
  }
  check(!exists(path.join(project, ".agents", "skills", LEGACY)), `no leftover .agents/skills/${LEGACY} (run "repair")`);
  const state = exists(statePath) ? readJson(statePath) : null;
  check(exists(path.join(project, "AGENTS.md")), "AGENTS.md present");
  const claude = path.join(project, "CLAUDE.md");
  check(exists(claude) && /^@AGENTS\.md\s*$/m.test(fs.readFileSync(claude, "utf8")), "CLAUDE.md imports @AGENTS.md");
  for (const f of [".work/PLAN.md", ".work/BRIEF.md", ".work/security/PROFILE.md"]) {
    check(exists(path.join(project, f)), `${f} present`);
  }
  for (const f of ["AGENTS.md", "CLAUDE.md"]) {
    const p = path.join(project, f);
    if (!exists(p)) continue;
    const text = fs.readFileSync(p, "utf8");
    const n = (text.match(/<(one or two lines|framework|cmd|5-15 lines|deduplicated|owner language|T0-T3|project|idea \|)[^>]*>/g) || []).length;
    check(n === 0, `${f} has no unfilled template placeholders (${n} found)`);
    check(!text.includes(`skills/${LEGACY}`), `${f} points to .agents/skills/${NAME}, not the old path`);
  }
  const skills = path.join(project, ".agents", "skills");
  if (exists(skills)) {
    for (const entry of fs.readdirSync(skills, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      check(exists(path.join(skills, entry.name, "SKILL.md")), `.agents/skills/${entry.name} has SKILL.md`);
      check(isLink(path.join(project, ".claude", "skills", entry.name)), `.claude/skills/${entry.name} is a link`);
    }
  }
  if (!isRepo) return;
  const gi = path.join(project, ".gitignore");
  check(readLines(gi).some((l) => [".gitignore", "/.gitignore"].includes(l.trim())), ".gitignore lists itself");
  const gitDir = git(project, ["rev-parse", "--absolute-git-dir"]);
  check(readLines(path.join(gitDir, "info", "exclude")).some((l) => l.startsWith(`# >>> ${NAME}`)), `.git/info/exclude has the ${NAME} block`);
  const hooksPath = git(project, ["config", "--get", "core.hooksPath"]);
  const hookDir = hooksPath ? path.resolve(project, hooksPath) : path.join(gitDir, "hooks");
  for (const hook of ["commit-msg", "pre-commit"]) {
    const p = path.join(hookDir, hook);
    check(exists(p) && fs.readFileSync(p, "utf8").includes(NAME), `${hook} hook installed`);
  }
  const tracked = (git(project, ["ls-files"]) || "").split("\n").filter((f) => KITCHEN_TRACKED.test(f));
  check(tracked.length === 0, `no kitchen files tracked by git (${tracked.length} found)`);
  if (state?.owner?.git_email) {
    check(git(project, ["config", "user.email"]) === state.owner.git_email, "git user.email matches the owner");
  }
  const branches = (git(project, ["branch", "--list", "--format=%(refname:short)"]) || "")
    .split("\n")
    .filter((b) => /(^|\/)(agent|claude|cursor|copilot|gemini|ai|bot)[-/]/.test(b));
  check(branches.length === 0, `no agent-named local branches (${branches.join(", ")})`);
}

function verify(projectArg, skillOnly) {
  const failed = [];
  let passed = 0;
  const check = (ok, what) => (ok ? passed++ : failed.push(what));
  if (skillOnly) verifySkill(check);
  else {
    const { project, isRepo } = resolveProject(projectArg);
    verifyProject(project, isRepo, check);
  }
  if (!failed.length) {
    console.log(`verify: all ${passed} checks passed`);
    return 0;
  }
  console.log(`verify: ${passed} passed, ${failed.length} failed`);
  for (const f of failed) console.log(`  FAIL ${f}`);
  return 1;
}

// --- session check (Claude Code plugin SessionStart hook) -----------------------------

const newer = (a, b) => {
  const pa = String(a).split(".").map(Number);
  const pb = String(b).split(".").map(Number);
  for (let i = 0; i < 3; i++) if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0);
  return false;
};

// Prints short notes for the agent's context; silent when there is nothing to say.
// Never fails: a broken check must not block a session.
function sessionCheck(projectArg) {
  try {
    const { project, isRepo } = resolveProject(projectArg || process.env.CLAUDE_PROJECT_DIR);
    const copy = path.join(project, ".agents", "skills", NAME);
    const repair = `node .agents/skills/${NAME}/scripts/cli.mjs repair`;
    const notes = [];
    if (exists(path.join(project, ".agents", "skills", LEGACY, "state.json"))) {
      notes.push(`This project uses the old project-os install. Offer the owner the Northstar update (/northstar:update); it moves the install in place.`);
    } else if (exists(path.join(copy, "state.json"))) {
      const state = readJson(path.join(copy, "state.json"));
      const master = fs.readFileSync(path.join(SKILL_ROOT, "VERSION"), "utf8").trim();
      if (state.version && newer(master, state.version)) {
        notes.push(`Northstar ${master} is available; this project runs ${state.version}. Mention it to the owner once and offer /northstar:update; do not block the task.`);
      }
      if (isRepo) {
        const gitDir = git(project, ["rev-parse", "--absolute-git-dir"]);
        const hooksPath = git(project, ["config", "--get", "core.hooksPath"]);
        const hook = path.join(hooksPath ? path.resolve(project, hooksPath) : path.join(gitDir, "hooks"), "commit-msg");
        const hookOk = exists(hook) && fs.readFileSync(hook, "utf8").includes(NAME);
        const excludeOk = readLines(path.join(gitDir, "info", "exclude")).some((l) => l.startsWith(`# >>> ${NAME}`));
        if (!hookOk || !excludeOk) {
          notes.push(`Local git hooks or ignore rules are missing in this clone. Run \`${repair}\` before the first git add.`);
        }
      }
    }
    if (notes.length) console.log(["Northstar:", ...notes.map((n) => `- ${n}`)].join("\n"));
  } catch {
    // stay silent
  }
  return 0;
}

// --- entry ---------------------------------------------------------------------------

const USAGE = `usage: northstar <init|repair|link-skills|untrack|verify|session-check> [project] [--skill]`;

function main(argv) {
  const [command, ...rest] = argv;
  const flags = new Set(rest.filter((a) => a.startsWith("--")));
  const projectArg = rest.find((a) => !a.startsWith("--"));
  switch (command) {
    case "init":
    case "install": {
      const { project, isRepo } = resolveProject(projectArg);
      install(project, isRepo);
      return 0;
    }
    case "repair": {
      const { project, isRepo } = resolveProject(projectArg);
      install(project, isRepo, { repair: true });
      return 0;
    }
    case "link-skills": {
      const { project } = resolveProject(projectArg);
      migrateLegacy(project);
      linkSkills(project);
      return 0;
    }
    case "untrack": {
      const { project, isRepo } = resolveProject(projectArg);
      if (!isRepo) throw new Error("not a git repository");
      reportTracked(project, true);
      return 0;
    }
    case "verify":
      return verify(projectArg, flags.has("--skill"));
    case "session-check":
      return sessionCheck(projectArg);
    default:
      console.log(USAGE);
      return command ? 1 : 0;
  }
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (err) {
  console.error(`${NAME}: ${err.message}`);
  process.exitCode = 1;
}
