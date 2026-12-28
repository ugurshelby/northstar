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
//   node scripts/cli.mjs sync [project]          look for a new release (at most daily) and say so; installs nothing
//                                                --force: check now; --accept=<version>: install the one the owner said yes to
//   node scripts/cli.mjs update-done [project]   mark the changelog's "Projects:" items as applied
//   node scripts/cli.mjs fetch [--force]         refresh the shared copy only and print where it is
//   node scripts/cli.mjs propose <file> [project] send a reviewed lesson to the local inbox of the master
//   node scripts/cli.mjs session-check [project] the plugin's session-start hook: a quiet sync
//
// The agent runs this first, then does the judgment work in rules/setup.md.
// Safe to re-run: existing files are never overwritten, marker blocks are replaced.

import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const NAME = "northstar";
const LEGACY = "project-os";
const SKILL_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEMPLATES = path.join(SKILL_ROOT, "templates");
const IS_WIN = process.platform === "win32";
// Shared by every project and skill on this machine: the latest release, the owner's defaults, the inbox.
const HOME = process.env.NORTHSTAR_HOME || path.join(os.homedir(), `.${NAME}`);
const SHARED = path.join(HOME, "master");
const CHECK_EVERY_MS = 20 * 60 * 60 * 1000;
const EXCLUDE_BEGIN = `# >>> ${NAME} (kitchen files: never committed, never listed in .gitignore)`;
const EXCLUDE_END = `# <<< ${NAME}`;
const KITCHEN_TRACKED =
  /^(\.gitignore|AGENTS\.md|CLAUDE\.md|GEMINI\.md|ASSISTANT_NOTES\.md|QUALITY_GATES_AND_AUDIT\.md|\.cursorrules|\.windsurfrules|\.copilotignore|skills-lock\.json)$|^(\.work|\.agents|\.agent|\.claude|\.cursor|\.superpowers|\.github\/instructions)\/|^\.github\/copilot-instructions\.md$/;

// A repo that others clone may keep these two in git: state.json -> policies, "tracked". The pre-commit hook reads the same keys.
const TEAM_FILES = { ".gitignore": "gitignore", "AGENTS.md": "agents_md" };
const staysInGit = (state, file) => state?.policies?.[TEAM_FILES[file]] === "tracked";
const keepsGitignore = (state) => staysInGit(state, ".gitignore");
function filesInGit(project) {
  const out = git(project, ["ls-files", "-z"]);
  if (out === null) throw new Error("git could not list the files of this repository");
  return out.split("\0").filter(Boolean);
}
const trackedKitchen = (project, state) => filesInGit(project).filter((f) => KITCHEN_TRACKED.test(f) && !staysInGit(state, f));

const step = (text) => console.log(`  - ${text}`);
const exists = (p) => fs.existsSync(p);
const readJson = (p) => JSON.parse(fs.readFileSync(p, "utf8"));

function git(cwd, args, { quiet = true } = {}) {
  try {
    return execFileSync("git", ["-C", cwd, ...args], {
      encoding: "utf8",
      maxBuffer: 1 << 28, // the file list of a large repository passes the default of 1 MB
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
    return fs.realpathSync.native(p);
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

const versionOf = (dir) => {
  try {
    return fs.readFileSync(path.join(dir, "VERSION"), "utf8").trim();
  } catch {
    return "";
  }
};

function loadOwner() {
  const file = [path.join(SKILL_ROOT, "owner.local.json"), path.join(HOME, "owner.json")].find(exists);
  return file ? readJson(file) : null;
}

// --- install, repair -----------------------------------------------------------------

function linkSkills(project) {
  const src = path.join(project, ".agents", "skills");
  if (!exists(src)) return;
  const dst = path.join(project, ".claude", "skills");
  fs.mkdirSync(dst, { recursive: true });
  // Drop links into .agents/skills whose skill is gone. A broken link to anywhere else is not ours.
  for (const name of fs.readdirSync(dst)) {
    const link = path.join(dst, name);
    if (!isLink(link) || exists(link)) continue;
    // Compare real folders: the same place can be written in two ways (/var and /private/var, short names on Windows).
    const parent = realOrEmpty(path.dirname(path.resolve(dst, fs.readlinkSync(link))));
    if (parent && parent === realOrEmpty(src)) {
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
  step(`rule files still name the old path: the agent updates them (rules/setup.md, Update)`);
}

// What a project copy contains, whichever way the install runs (clone, npx or plugin).
// First-party skills are installed once per machine or project, not inside every copy.
const COPY_ENTRIES = ["SKILL.md", "VERSION", "CHANGELOG.md", "LICENSE", "package.json", "owner.example.json", "rules", "models", "scripts", "templates"];
const MASTER_ONLY = new Set(["scripts/test-sync.mjs", "scripts/retired.json"]);

// The files of this release that belong in a project copy.
const releaseFiles = () =>
  COPY_ENTRIES.filter((e) => exists(path.join(SKILL_ROOT, e)))
    .flatMap((e) => (fs.statSync(path.join(SKILL_ROOT, e)).isDirectory() ? relFiles(path.join(SKILL_ROOT, e)).map((f) => `${e}/${f}`) : [e]))
    .filter((f) => !MASTER_ONLY.has(f));

// Refuses to write through a link: the file behind it may belong to something else.
function refuseLinks(root, files) {
  for (const f of files) {
    let at = root;
    for (const part of ["", ...f.split("/")]) {
      at = path.join(at, part);
      if (isLink(at)) throw new Error(`${at} is a link; nothing was changed. Replace it with a real folder or file, then try again`);
    }
  }
}

// An interrupted write leaves the old file in place.
function writeJson(file, value, indent = 2) {
  const temp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(value, null, indent) + "\n", "utf8");
  fs.renameSync(temp, file);
}

const HOOKS = ["commit-msg", "pre-commit"];

// Where this repository's hooks live. "outside": a hook manager or a folder shared with other projects.
function hookPlace(project) {
  const gitDir = git(project, ["rev-parse", "--absolute-git-dir"]);
  const hooksPath = git(project, ["config", "--get", "core.hooksPath"]);
  const dir = hooksPath ? path.resolve(project, hooksPath) : path.join(gitDir, "hooks");
  return { dir, outside: !(path.resolve(dir) + path.sep).startsWith(path.resolve(gitDir) + path.sep) };
}

// "missing", "ours" or "theirs"
function hookOwner(file) {
  if (!exists(file)) return "missing";
  return /^# (northstar|project-os) (commit-msg|pre-commit):/m.test(fs.readFileSync(file, "utf8")) ? "ours" : "theirs";
}

function copyRelease(target) {
  for (const f of releaseFiles()) {
    fs.mkdirSync(path.dirname(path.join(target, f)), { recursive: true });
    fs.copyFileSync(path.join(SKILL_ROOT, f), path.join(target, f));
  }
}

function install(project, isRepo, { repair = false, untrack = false } = {}) {
  const target = path.join(project, ".agents", "skills", NAME);
  const inTarget = realOrEmpty(SKILL_ROOT) === realOrEmpty(target);
  const owner = loadOwner();

  console.log(`${NAME} ${repair ? "repair" : "install"} -> ${project}`);
  if (!isRepo) step("no git repository: git steps are skipped (local-only project)");
  migrateLegacy(project);

  // 1. Copy the skill into the project (skipped when running from the project copy).
  if (!inTarget && !repair) {
    if (exists(path.join(target, "state.json"))) {
      return updateCopy(project, isRepo);
    }
    refuseLinks(target, releaseFiles());
    // Without state.json nobody knows whose files these are, so keep every one that would be replaced.
    const backup = path.join(project, ".work", "northstar-backup", "unknown");
    const differs = releaseFiles().filter((f) => exists(path.join(target, f)) && hashFile(path.join(target, f)) !== hashFile(path.join(SKILL_ROOT, f)));
    refuseLinks(project, differs.map((f) => `.work/northstar-backup/unknown/${f}`));
    for (const f of differs) keepAside(target, f, backup);
    if (differs.length) step(`${differs.length} files that were already there kept in .work/northstar-backup/unknown/`);
    copyRelease(target);
    writeManifest(target);
    step(`copied the skill to .agents/skills/${NAME}`);
    const carrier = realOrEmpty(SKILL_ROOT);
    if (carrier.startsWith(project + path.sep) && carrier !== realOrEmpty(target)) {
      step(`the drop-in copy at ${carrier} can be deleted now (the project copy is in place)`);
    }
  }

  // A copy placed by hand and installed from there gets its file list now.
  if (inTarget && !repair && !exists(path.join(target, "state.json")) && !trustedManifest(target)) writeManifest(target);

  // 2. Kitchen layout: create what is missing, never overwrite.
  if (!repair) {
    const created = [];
    const map = {
      "AGENTS.md": "AGENTS.md",
      "CLAUDE.md": "CLAUDE.md",
      "GEMINI.md": "GEMINI.md",
      [`agents/rules/00-${NAME}.md`]: `.agents/rules/00-${NAME}.md`,
      "claude/agents/critic.md": ".claude/agents/critic.md",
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
    // A rule file that was in git before Northstar came belongs to the team.
    const inGit = isRepo ? filesInGit(project) : [];
    for (const [file, key] of Object.entries(TEAM_FILES)) {
      if (!inGit.includes(file)) continue;
      state.policies[key] = "tracked";
      step(`${file} is already in git and stays there (state.json, policies.${key}; "local" keeps it out)`);
    }
    writeJson(statePath, state);
    step("seeded state.json (the agent completes it during install)");
  }
  const state = exists(statePath) ? readJson(statePath) : null;

  if (isRepo) {
    // 4. Ignore rules: .gitignore lists itself unless the project keeps it in git; kitchen patterns go to .git/info/exclude.
    const gi = path.join(project, ".gitignore");
    // A project that hides .env.example has a reason; it is never opened again.
    const hidesExample =
      git(project, ["check-ignore", "-q", "--no-index", ".env.example"]) !== null ||
      readLines(gi).some((l) => /^[^#!].*\.env\.example\s*$/.test(l)); // in a subfolder
    if (!exists(gi)) {
      writeLf(gi, readLines(path.join(TEMPLATES, "git", "gitignore")).filter((l) => !(hidesExample && l.trim() === "!.env.example")));
      step("wrote .gitignore from the template");
    } else {
      const before = readLines(gi);
      let lines = [...before];
      if (!keepsGitignore(state) && !lines.some((l) => [".gitignore", "/.gitignore"].includes(l.trim()))) {
        lines = [".gitignore", ...lines];
        step(".gitignore now lists itself");
      }
      const missing = [".env", ".env.*"].filter((must) => !lines.includes(must));
      for (const must of missing) step(`added ${must} to .gitignore`);
      lines.push(...missing);
      // A negation only works after the pattern it negates, so keep it last.
      if (missing.length && !hidesExample) lines = [...lines.filter((l) => l.trim() !== "!.env.example"), "!.env.example"];
      if (lines.join("\n") !== before.join("\n")) writeLf(gi, lines);
    }
    const gitDir = git(project, ["rev-parse", "--absolute-git-dir"]);
    const exclude = path.join(gitDir, "info", "exclude");
    writeLf(exclude, removeMarkerBlock(readLines(exclude), `# >>> ${LEGACY}`, `# <<< ${LEGACY}`));
    const block = readLines(path.join(TEMPLATES, "git", "info-exclude")).filter((l) => l !== "");
    setMarkerBlock(exclude, block, EXCLUDE_BEGIN, EXCLUDE_END);
    step("kitchen patterns written to .git/info/exclude");

    // 5. Local hooks and the banned-terms list.
    const place = hookPlace(project);
    const written = [];
    if (place.outside) step(`git hooks live in ${place.dir}, outside this repository's .git: nothing written there (rules/publishing.md)`);
    else {
      fs.mkdirSync(place.dir, { recursive: true });
      for (const hook of HOOKS) {
        const dest = path.join(place.dir, hook);
        const template = path.join(TEMPLATES, "git", "hooks", hook);
        if (hookOwner(dest) === "theirs") {
          step(`this project has its own ${hook} hook: left as it is, Northstar's check is not active (rules/publishing.md)`);
          continue;
        }
        if (exists(dest) && hashFile(dest) !== hashFile(template)) {
          refuseLinks(project, [`.work/northstar-backup/hooks/${hook}`]);
          keepAside(place.dir, hook, path.join(project, ".work", "northstar-backup", "hooks"));
        }
        writeLf(dest, readLines(template));
        if (!IS_WIN) fs.chmodSync(dest, 0o755);
        written.push(hook);
      }
    }
    let banned = readLines(path.join(TEMPLATES, "git", "commit-banned"));
    if (state?.policies?.ai_terms_in_commits) {
      banned = removeMarkerBlock(banned, "# >>> ai-tool-names", "# <<< ai-tool-names");
    }
    if (staysInGit(state, "AGENTS.md")) banned = banned.map((l) => l.replace("|AGENTS|", "|"));
    const bannedFile = path.join(gitDir, "info", "commit-banned");
    const current = readLines(bannedFile);
    const mark = current.indexOf("# owner-specific");
    const terms = owner?.banned_terms?.length ? owner.banned_terms : mark >= 0 ? current.slice(mark + 1) : [];
    if (terms.length) banned.push("# owner-specific", ...terms);
    writeLf(bannedFile, banned);
    if (written.length) step(`hooks installed: ${written.join(", ")}`);

    // 6. Git identity: filled in once when git has none. An identity that exists is never changed.
    const who = state?.owner?.git_email ? state.owner : owner?.owner;
    if (who?.git_email) {
      for (const [key, value] of [["user.email", who.git_email], ["user.name", who.git_name]]) {
        const now = git(project, ["config", key]);
        if (!value || now === value) continue;
        if (now || repair) step(`git ${key} differs from the owner's settings: not changed, ask the owner`);
        else {
          git(project, ["config", key, value]);
          step(`repo ${key} set to the owner's`);
        }
      }
    } else {
      step("no owner identity known: check 'git config user.email' before the first commit");
    }

    // 7. Kitchen files that are already tracked.
    reportTracked(project, untrack);
  }

  // 8. Skill links for Claude Code.
  linkSkills(project);
  addSessionHook(project);
  console.log(repair ? "done." : "done. Next: rules/setup.md, Install, from step 3.");
}

const SESSION_HOOK = `node "$CLAUDE_PROJECT_DIR/.agents/skills/${NAME}/scripts/cli.mjs" sync --quiet`;

function hasSessionHook(project) {
  const file = path.join(project, ".claude", "settings.json");
  return exists(file) && fs.readFileSync(file, "utf8").includes(`${NAME}/scripts/cli.mjs`);
}

// Claude Code runs the sync at session start; other tools follow the line in AGENTS.md.
function addSessionHook(project) {
  if (hasSessionHook(project)) return;
  const file = path.join(project, ".claude", "settings.json");
  let settings = {};
  if (exists(file)) {
    try {
      settings = readJson(file);
    } catch {
      step(".claude/settings.json is not valid JSON: session-start sync not added");
      return;
    }
  }
  settings.hooks ??= {};
  settings.hooks.SessionStart ??= [];
  settings.hooks.SessionStart.push({
    matcher: "startup|resume",
    hooks: [{ type: "command", command: SESSION_HOOK, timeout: 180 }],
  });
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(settings, null, 2) + "\n", "utf8");
  step("added the session-start sync to .claude/settings.json");
}

function reportTracked(project, untrack) {
  const statePath = path.join(project, ".agents", "skills", NAME, "state.json");
  const state = exists(statePath) ? readJson(statePath) : null;
  const files = trackedKitchen(project, state);
  if (!files.length) return;
  if (untrack) {
    // Stop at the first refusal (git prints the reason), then look at what is really in git.
    for (const f of files) if (git(project, ["--literal-pathspecs", "rm", "--cached", "--quiet", "--", f], { quiet: false }) === null) break;
    const left = trackedKitchen(project, state);
    if (left.length) {
      const names = left.slice(0, 20).join(", ") + (left.length > 20 ? ", ..." : "");
      throw new Error(`${left.length} of ${files.length} files are still in git: ${names}. Solve what git reports above, then run "untrack" again`);
    }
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

  const roots = ["rules", "models", "templates", "scripts", "skills", "showcase"];
  const masterEntries = new Set([
    ...COPY_ENTRIES, ".claude-plugin", ".github", "commands", "hooks", "skills", "showcase", "README.md",
    "CODE_OF_CONDUCT.md", "CONTRIBUTING.md", "SECURITY.md", "MAINTENANCE.md",
  ]);
  const skipDir = (p) => /[\\/](\.work|\.git|node_modules)$/.test(p);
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
    check(!text.includes(LEGACY) || ["CHANGELOG.md", "rules/setup.md", "commands/install.md", "commands/update.md", "SKILL.md"].includes(rel), `${rel} does not use the old name`);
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
  const inventory = fs.readFileSync(path.join(SKILL_ROOT, "rules", "skills.md"), "utf8");
  if (exists(skillsDir)) {
    for (const entry of fs.readdirSync(skillsDir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const subSkill = path.join(skillsDir, entry.name, "SKILL.md");
      check(exists(subSkill), `skills/${entry.name}/SKILL.md present`);
      check(inventory.includes(`\`${entry.name}\``), `rules/skills.md lists the first-party skill ${entry.name}`);
      if (exists(subSkill)) {
        const text = fs.readFileSync(subSkill, "utf8").replace(/\r/g, "");
        check(new RegExp(`^---\\s*\\nname:\\s*${entry.name}\\s*\\ndescription:\\s*\\S`).test(text), `skills/${entry.name}/SKILL.md frontmatter (name, description)`);
      }
    }
  }
  verifyLimits(check);
  // In the master's own repository, checked source files must be tracked or addable
  // (the kitchen exclude block matches AGENTS.md at any depth, templates included).
  if (git(SKILL_ROOT, ["rev-parse", "--show-toplevel"])) {
    const sourceFiles = files
      .map((f) => path.relative(SKILL_ROOT, f).split(path.sep).join("/"))
      .filter((f) => [...roots, "commands", "hooks", ".claude-plugin"].some((r) => f.startsWith(r + "/")));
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

// The rules stay small on purpose: growth has to replace something, not pile up.
function verifyLimits(check) {
  const words = (file) => fs.readFileSync(file, "utf8").split(/\s+/).filter(Boolean).length;
  const rules = walk(path.join(SKILL_ROOT, "rules"));
  const total = rules.reduce((n, f) => n + words(f), 0);
  check(rules.length <= 6, `at most 6 rule files (${rules.length})`);
  check(total <= 6500, `rules/ within 6500 words (${total})`);
  const start = words(path.join(SKILL_ROOT, "SKILL.md")) + words(path.join(TEMPLATES, "AGENTS.md"));
  check(start <= 1300, `SKILL.md and the AGENTS.md template within 1300 words (${start})`);
  const models = path.join(SKILL_ROOT, "models");
  const index = fs.readFileSync(path.join(models, "README.md"), "utf8");
  for (const entry of fs.readdirSync(models, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const file = path.join(models, entry.name, "rules.md");
    check(exists(file) && exists(path.join(models, entry.name, "profile.md")), `models/${entry.name} has rules.md and profile.md`);
    check(index.includes(`${entry.name}/rules.md`), `models/README.md lists ${entry.name}`);
    if (!exists(file)) continue;
    const count = (fs.readFileSync(file, "utf8").match(/^- /gm) || []).length;
    check(count <= 10, `models/${entry.name}/rules.md has at most 10 rules (${count})`);
  }
  const dated = fs.readFileSync(path.join(models, "ROUTING.md"), "utf8").match(/^Updated (\d{1,2} \w+ \d{4})/m);
  check(Boolean(dated), "models/ROUTING.md says when it was updated");
  const age = dated ? (Date.now() - Date.parse(`${dated[1]} UTC`)) / 86400000 : 0;
  if (age > 14) console.log(`note: models/ROUTING.md is ${Math.floor(age)} days old; the weekly round is due (MAINTENANCE.md)`);
}

function verifyProject(project, isRepo, check) {
  const copy = path.join(project, ".agents", "skills", NAME);
  const statePath = path.join(copy, "state.json");
  check(exists(statePath), `state.json present in .agents/skills/${NAME}`);
  const manifest = trustedManifest(copy);
  check(Boolean(manifest), `${NAME} manifest present (run "init" of the release again)`);
  for (const rel of Object.keys(manifest || {})) check(exists(path.join(copy, rel)), `${rel} present in .agents/skills/${NAME}`);
  check(!exists(path.join(project, ".agents", "skills", LEGACY)), `no leftover .agents/skills/${LEGACY} (run "repair")`);
  const state = exists(statePath) ? readJson(statePath) : null;
  check(!state?.pending, `update ${state?.pending?.from} -> ${state?.pending?.to} applied to the project's own files (rules/setup.md, Update)`);
  check(hasSessionHook(project), "session-start sync in .claude/settings.json");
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
    check(!new RegExp(`skills/${NAME}/(references|workflows|catalog|security|stacks|design)/`).test(text), `${f} has no paths from before version 6`);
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
  if (!keepsGitignore(state)) {
    check(readLines(gi).some((l) => [".gitignore", "/.gitignore"].includes(l.trim())), ".gitignore lists itself");
  }
  const gitDir = git(project, ["rev-parse", "--absolute-git-dir"]);
  check(readLines(path.join(gitDir, "info", "exclude")).some((l) => l.startsWith(`# >>> ${NAME}`)), `.git/info/exclude has the ${NAME} block`);
  const place = hookPlace(project);
  for (const hook of HOOKS) {
    const who = hookOwner(path.join(place.dir, hook));
    if (who !== "ours" && (place.outside || who === "theirs")) console.log(`note: Northstar's ${hook} check is not active; the project manages its own hooks`);
    else check(who === "ours", `${hook} hook installed`);
  }
  const tracked = trackedKitchen(project, state);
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

// --- update --------------------------------------------------------------------------

const isVersion = (v) => /^\d+\.\d+\.\d+$/.test(String(v));
const newer = (a, b) => {
  const pa = String(a).split(".").map(Number);
  const pb = String(b).split(".").map(Number);
  for (let i = 0; i < 3; i++) if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0);
  return false;
};
const relFiles = (dir) => walk(dir).map((f) => path.relative(dir, f).split(path.sep).join("/"));
const OWN_FILES = new Set(["state.json", ".manifest.json"]);
// Line endings do not count as a local edit.
const hashFile = (file) =>
  crypto.createHash("sha256").update(fs.readFileSync(file, "latin1").replace(/\r\n/g, "\n"), "latin1").digest("hex");

// Lists only what the release brought. A file added by the project is never listed, so no update removes it.
function writeManifest(target) {
  const files = Object.fromEntries(releaseFiles().map((f) => [f, hashFile(path.join(target, f))]));
  writeJson(path.join(target, ".manifest.json"), { version: versionOf(SKILL_ROOT), files }, 1);
}

// Manifests from before 6.0 also listed the project's own files, so they are not trusted.
function trustedManifest(target) {
  try {
    const { version, files } = readJson(path.join(target, ".manifest.json"));
    const valid = isVersion(version) && files && typeof files === "object" && Object.values(files).every((h) => /^[0-9a-f]{64}$/.test(h));
    return valid ? files : null;
  } catch {
    return null;
  }
}

// Keeps a copy in .work/northstar-backup/<version>/ and never overwrites an earlier one.
function keepAside(target, rel, backup) {
  const from = path.join(target, rel);
  let to = path.join(backup, rel);
  for (let n = 2; exists(to); n++) {
    if (hashFile(to) === hashFile(from)) return;
    to = path.join(backup, `${rel}.${n}`);
  }
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}

function fillDefaults(value, defaults) {
  for (const [key, fallback] of Object.entries(defaults)) {
    if (value[key] === undefined) value[key] = fallback;
    else if (fallback && value[key] && typeof fallback === "object" && !Array.isArray(fallback) && typeof value[key] === "object") {
      fillDefaults(value[key], fallback);
    }
  }
  return value;
}

// True when a release after `from` asks installed projects to change their own files.
function hasProjectItems(from) {
  const sections = fs.readFileSync(path.join(SKILL_ROOT, "CHANGELOG.md"), "utf8").split(/^## /m).slice(1);
  return sections.some((s) => /^\d+\.\d+\.\d+/.test(s) && newer(s.match(/^[\d.]+/)[0], from) && /\bProjects?:/.test(s));
}

// Brings the project copy to the version of the copy this script runs from.
function updateCopy(project, isRepo) {
  migrateLegacy(project);
  const target = path.join(project, ".agents", "skills", NAME);
  const statePath = path.join(target, "state.json");
  if (!exists(statePath)) throw new Error(`${NAME} is not installed in ${project}`);
  const state = readJson(statePath);
  const from = isVersion(state.version) ? state.version : "0.0.0"; // also names the backup folder
  const to = versionOf(SKILL_ROOT);
  const manifest = trustedManifest(target);
  if (!newer(to, from) && !(to === from && !manifest)) {
    console.log(`${NAME} ${from} is already current in ${project}`);
    return;
  }

  // A file is ours when its content is known: from the manifest, or from the list of published releases.
  const list = path.join(SKILL_ROOT, "scripts", "retired.json");
  if (!manifest && !exists(list)) throw new Error("this copy cannot update an older install; run init from a full release (rules/setup.md)");
  const retired = manifest ? {} : readJson(list);
  const incoming = new Set(releaseFiles());
  const backup = path.join(project, ".work", "northstar-backup", from);
  const keep = [];
  const remove = [];
  for (const rel of relFiles(target)) {
    if (OWN_FILES.has(rel)) continue;
    const hash = hashFile(path.join(target, rel));
    const ours = manifest ? manifest[rel] === hash : Boolean(retired[rel]?.includes(hash.slice(0, 16)));
    const shipped = manifest ? rel in manifest : rel in retired;
    const same = incoming.has(rel) && hash === hashFile(path.join(SKILL_ROOT, rel));
    if (!ours && !same && (shipped || incoming.has(rel))) {
      keep.push(rel);
    }
    // Edited files of a retired page are safe in the backup; files the project added stay where they are.
    if (shipped && !incoming.has(rel)) remove.push(rel);
  }
  // Everything that can refuse does so before the first change; every backup exists before the first deletion.
  refuseLinks(target, [...incoming, ...OWN_FILES]);
  refuseLinks(project, keep.map((f) => `.work/northstar-backup/${from}/${f}`));
  for (const rel of keep) keepAside(target, rel, backup);
  for (const rel of remove) fs.rmSync(path.join(target, rel));
  removeEmptyFolders(target);
  copyRelease(target);
  writeManifest(target);
  step(`updated the project copy ${from} -> ${to}`);
  if (keep.length) step(`${keep.length} files with local changes kept in .work/northstar-backup/${from}/`);
  install(project, isRepo, { repair: true });

  // The version is written last, so an interrupted update runs again.
  fillDefaults(state, readJson(path.join(TEMPLATES, "state.json")));
  if (state.policies.updates !== "off") state.policies.updates = "ask";
  if (hasProjectItems(from)) state.pending = { from: state.pending?.from || from, to };
  state.version = to;
  state.updated = new Date().toISOString().slice(0, 10);
  writeJson(statePath, state);
}

function removeEmptyFolders(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = path.join(dir, entry.name);
    removeEmptyFolders(full);
    if (!fs.readdirSync(full).length) fs.rmdirSync(full);
  }
}

// Releases are version tags. Nothing between two tags ever reaches a project.
function latestTag(repo) {
  const out = execFileSync("git", ["ls-remote", "--tags", "--refs", repo, "v*"], {
    encoding: "utf8",
    timeout: 15000,
    stdio: ["ignore", "pipe", "ignore"],
    env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
  });
  const versions = [...out.matchAll(/refs\/tags\/v(\d+\.\d+\.\d+)$/gm)].map((m) => m[1]);
  return versions.reduce((best, v) => (newer(v, best) ? v : best), "0.0.0");
}

// Keeps one shared copy of the latest release per machine. Returns its version, "" when there is none.
function fetchShared({ force = false } = {}) {
  const checkFile = path.join(HOME, "check.json");
  const have = versionOf(SHARED);
  let last = 0;
  try {
    last = readJson(checkFile).next || 0;
  } catch {
    // first run
  }
  if (!force && have && Date.now() < last) return have;
  if (!force && !have && Date.now() < last) return "";

  fs.mkdirSync(HOME, { recursive: true });
  const lock = path.join(HOME, ".lock");
  try {
    if (exists(lock) && Date.now() - fs.statSync(lock).mtimeMs > 5 * 60 * 1000) fs.rmSync(lock, { recursive: true });
    fs.mkdirSync(lock);
  } catch {
    return have; // another session is fetching
  }
  const incoming = path.join(HOME, `incoming-${process.pid}`);
  const previous = path.join(HOME, `previous-${process.pid}`);
  let wait = 60 * 60 * 1000; // after a failure, try again in an hour
  try {
    const repo = process.env.NORTHSTAR_REPO || readJson(path.join(SKILL_ROOT, "package.json")).repository.url.replace(/^git\+/, "");
    const tag = latestTag(repo);
    if (newer(tag, have || "0.0.0")) {
      execFileSync("git", ["-c", "core.autocrlf=false", "-c", "advice.detachedHead=false", "clone", "-q", "--depth", "1", "--branch", `v${tag}`, repo, incoming], {
        timeout: 40000,
        stdio: "ignore",
        env: { ...process.env, GIT_TERMINAL_PROMPT: "0" },
      });
      if (versionOf(incoming) !== tag) throw new Error(`release v${tag} carries VERSION ${versionOf(incoming) || "none"}`);
      // The shared copy is a download, but someone may have worked in it: then it is set aside, not deleted.
      if (exists(SHARED) && exists(path.join(SHARED, ".git")) && git(SHARED, ["status", "--porcelain"]) !== "") {
        fs.cpSync(SHARED, path.join(HOME, `master-edited-${have || "unknown"}-${Date.now()}`), { recursive: true });
      }
      if (exists(SHARED)) fs.renameSync(SHARED, previous);
      try {
        fs.renameSync(incoming, SHARED);
      } catch (err) {
        if (exists(previous)) fs.renameSync(previous, SHARED);
        throw err;
      }
    }
    wait = CHECK_EVERY_MS;
    return versionOf(SHARED);
  } catch (err) {
    if (force) throw err;
    return versionOf(SHARED);
  } finally {
    for (const dir of [incoming, previous, lock]) {
      try {
        fs.rmSync(dir, { recursive: true, force: true });
      } catch {
        // left for the next run
      }
    }
    fs.writeFileSync(checkFile, JSON.stringify({ next: Date.now() + wait, version: versionOf(SHARED) }) + "\n", "utf8");
  }
}

// Returns short notes for the agent; an empty list means nothing to say.
// `accept` is the version the owner said yes to; `true` means the one already downloaded and announced.
function sync(projectArg, { force = false, accept = false } = {}) {
  const { project, isRepo } = resolveProject(projectArg || process.env.CLAUDE_PROJECT_DIR);
  const statePath = path.join(project, ".agents", "skills", NAME, "state.json");
  const legacyPath = path.join(project, ".agents", "skills", LEGACY, "state.json");
  const installed = [statePath, legacyPath].find(exists);
  if (!installed) return [];
  const notes = [];
  let state = readJson(installed);
  // Only the owner's yes installs a release. "auto" and "notify" from older versions mean the same as "ask".
  if (state.policies?.updates !== "off" || force) {
    const have = versionOf(SHARED);
    const latest = accept && have && (accept === true || accept === have) ? have : fetchShared({ force });
    if (latest && newer(latest, state.version || "0.0.0")) {
      const cli = path.join(SHARED, "scripts", "cli.mjs");
      if (accept === true || accept === latest) {
        // The new release updates the project with its own code, so migrations travel with it.
        execFileSync(process.execPath, [cli, "init", project], { stdio: "ignore", timeout: 120000 });
        notes.push(`Updated Northstar ${state.version} -> ${latest}.`);
      } else {
        if (accept) notes.push(`Nothing was installed: the yes was for ${accept}, the current release is ${latest}.`);
        notes.push(`Northstar ${latest} is available; this project runs ${state.version}. Tell the owner once, in plain words, what it changes (${path.join(SHARED, "CHANGELOG.md")}) and ask. Install it only after their yes: node "${cli}" sync --accept=${latest} "${project}". Do not block the task.`);
      }
    }
  }
  if (!exists(statePath)) return notes;
  state = readJson(statePath);
  if (state.pending) {
    notes.push(`The rules moved from ${state.pending.from} to ${state.pending.to}. Apply the "Projects:" items of .agents/skills/${NAME}/CHANGELOG.md between those versions to this project's own files (rules/setup.md, Update), then run update-done.`);
  }
  if (isRepo) {
    const gitDir = git(project, ["rev-parse", "--absolute-git-dir"]);
    const place = hookPlace(project);
    const hookOk = place.outside || hookOwner(path.join(place.dir, "commit-msg")) !== "missing";
    const excludeOk = readLines(path.join(gitDir, "info", "exclude")).some((l) => l.startsWith(`# >>> ${NAME}`));
    if (!hookOk || !excludeOk) {
      notes.push(`Local git hooks or ignore rules are missing in this clone. Run \`node .agents/skills/${NAME}/scripts/cli.mjs repair\` before the first git add.`);
    }
  }
  return notes;
}

function runSync(projectArg, flags) {
  const quiet = flags.has("--quiet");
  const pinned = [...flags].find((f) => f.startsWith("--accept="))?.slice("--accept=".length);
  if (pinned !== undefined && !isVersion(pinned)) throw new Error("--accept= needs a version such as 6.0.0");
  const accept = pinned || flags.has("--accept") || flags.has("--major"); // --major: the flag's name before 6.0
  try {
    const notes = sync(projectArg, { force: flags.has("--force") || accept, accept });
    if (notes.length) console.log(["Northstar:", ...notes.map((n) => `- ${n}`)].join("\n"));
    else if (!quiet) console.log(`${NAME}: nothing to update.`);
    return 0;
  } catch (err) {
    if (err instanceof SyntaxError) console.log(`Northstar: state.json is not valid JSON, so nothing was checked (${err.message}). Repair the file.`);
    if (quiet) return 0; // a broken check must not block a session
    throw err;
  }
}

// --- lessons for the master ------------------------------------------------------------

// A lesson leaves the project only as generic text: no names, addresses, paths or secrets.
function propose(file, projectArg, nameOk) {
  if (!file || !exists(file)) throw new Error("usage: propose <file.md> [project] [--name-ok]");
  const { project } = resolveProject(projectArg);
  const text = fs.readFileSync(file, "utf8").replace(/^\uFEFF/, "");
  const problems = [];
  const title = text.match(/^# (.+)$/m)?.[1].trim();
  if (!title) problems.push("no title line (# ...)");
  const kind = text.match(/^Kind: *(lesson|rule|system|skill|model)\s*$/m)?.[1];
  if (!kind) problems.push("no Kind line: lesson, rule, system, skill or model");
  for (const field of ["Why", "Change", "Evidence"]) {
    if (!new RegExp(`^${field}: *\\S`, "m").test(text)) problems.push(`no ${field} line`);
  }
  if (kind && kind !== "lesson" && !/^Owner approved: *\d{4}-\d{2}-\d{2}\s*$/m.test(text)) {
    problems.push(`a ${kind} needs the owner's yes: add "Owner approved: YYYY-MM-DD" after asking`);
  }
  const statePath = path.join(project, ".agents", "skills", NAME, "state.json");
  const state = exists(statePath) ? readJson(statePath) : {};
  const low = text.toLowerCase();
  if (/[a-z]:[\\/]+users[\\/]|\/(home|Users)\/\w/i.test(text)) problems.push("contains a personal path");
  if (/[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(text)) problems.push("contains an e-mail address");
  if (/sk-[\w-]{20,}|AKIA[0-9A-Z]{16}|gh[ps]_\w{30,}|github_pat_\w{20,}|AIza[\w-]{35}|PRIVATE KEY/.test(text)) problems.push("contains what looks like a secret");
  const names = [state.project?.name, path.basename(project), state.owner?.first_name].filter((n) => n && n.length > 2);
  for (const n of new Set(names.map((x) => x.toLowerCase()))) {
    if (!nameOk && low.includes(n)) problems.push(`names the project or owner ("${n}"); reword it, or pass --name-ok when it is an ordinary word`);
  }
  if (problems.length) throw new Error(`not sent:\n  - ${problems.join("\n  - ")}`);
  const slug = title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "lesson";
  const dest = path.join(HOME, "inbox", `${new Date().toISOString().slice(0, 10)}-${slug}.md`);
  if (exists(dest)) throw new Error(`already in the inbox: ${dest}`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, text, "utf8");
  console.log(`in the inbox for the next release: ${dest}`);
}

// --- entry ---------------------------------------------------------------------------

const USAGE = `usage: northstar <init|repair|sync|update-done|fetch|propose|link-skills|untrack|verify|session-check> [project]`;

function main(argv) {
  const [command, ...rest] = argv;
  const flags = new Set(rest.filter((a) => a.startsWith("--")));
  const args = rest.filter((a) => !a.startsWith("--"));
  const projectArg = args[0];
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
    case "sync":
      return runSync(projectArg, flags);
    case "session-check": {
      // Projects with their own session hook already ran the sync.
      const root = path.resolve(projectArg || process.env.CLAUDE_PROJECT_DIR || process.cwd());
      return hasSessionHook(root) ? 0 : runSync(root, new Set(["--quiet"]));
    }
    case "update-done": {
      const { project } = resolveProject(projectArg);
      const statePath = path.join(project, ".agents", "skills", NAME, "state.json");
      const state = readJson(statePath);
      state.pending = null;
      writeJson(statePath, state);
      console.log("update marked as applied.");
      return 0;
    }
    case "fetch": {
      const version = fetchShared({ force: flags.has("--force") });
      if (!version) throw new Error("no release available (offline, or nothing published yet)");
      console.log(`${NAME} ${version}: ${SHARED}`);
      return 0;
    }
    case "propose":
      propose(args[0], args[1], flags.has("--name-ok"));
      return 0;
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
