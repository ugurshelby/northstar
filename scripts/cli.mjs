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

function git(cwd, args, { quiet = true, input } = {}) {
  try {
    return execFileSync("git", ["-C", cwd, ...args], {
      encoding: "utf8",
      maxBuffer: 1 << 28, // the file list of a large repository passes the default of 1 MB
      input,
      stdio: [input ? "pipe" : "ignore", "pipe", quiet ? "ignore" : "inherit"],
    }).trim();
  } catch (error) {
    if (args[0] === "check-ignore") {
      if (error.status === 1) return args.includes("--stdin") ? "" : null;
      throw new Error("git check-ignore failed; ignore rules were not changed");
    }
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
  if (exists(to) || isLink(to)) return false;
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
  return true;
}

// Replace ignore rules in one rename so readers always see a complete set.
function writeIgnore(file, lines) {
  const temp = `${file}.${crypto.randomUUID()}.tmp`;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(temp, lines.join("\n").replace(/\n+$/, "") + "\n", { flag: "wx" });
  try {
    fs.renameSync(temp, file);
  } finally {
    fs.rmSync(temp, { force: true });
  }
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
  return { project: realOrEmpty(project) || project, isRepo: Boolean(top) };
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
      if (at !== path.join(root, f) && exists(at) && !isLink(at) && !fs.lstatSync(at).isDirectory()) throw new Error(`${at} is not a folder`);
      if (isLink(at)) throw new Error(`${at} is a link; nothing was changed. Replace it with a real folder or file, then try again`);
    }
  }
}

// An interrupted write leaves the old file in place.
function writeJson(file, value, indent = 2) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(temp, JSON.stringify(value, null, indent) + "\n", { flag: "wx" });
  fs.renameSync(temp, file);
}

const HOOKS = ["commit-msg", "pre-commit"];

// Git reads hooks, config and info/ from the shared folder, also in a worktree.
const sharedGitDir = (project) => path.resolve(project, git(project, ["rev-parse", "--git-common-dir"]));

// Where this repository's hooks live. "outside": a hook manager or a folder shared with other projects.
function hookPlace(project) {
  const gitDir = sharedGitDir(project);
  const hooksPath = git(project, ["config", "--get", "core.hooksPath"]);
  const dir = hooksPath ? path.resolve(project, hooksPath) : path.join(gitDir, "hooks");
  return { dir, outside: !(path.resolve(dir) + path.sep).startsWith(path.resolve(gitDir) + path.sep) };
}

// "missing", "ours" or "theirs"
const linkedFile = (file) => isLink(file) || (exists(file) && fs.statSync(file).nlink > 1);

function hookOwner(file) {
  if (linkedFile(file)) return "theirs";
  if (!exists(file)) return "missing";
  return /^# (northstar|project-os) (commit-msg|pre-commit):/m.test(fs.readFileSync(file, "utf8")) ? "ours" : "theirs";
}

function copyRelease(target) {
  for (const f of releaseFiles()) {
    fs.mkdirSync(path.dirname(path.join(target, f)), { recursive: true });
    fs.copyFileSync(path.join(SKILL_ROOT, f), path.join(target, f));
  }
}

function backupRoot(project, isRepo, policies) {
  if (policies?.work !== "none") return path.join(project, ".work", "northstar-backup");
  if (isRepo) return path.join(git(project, ["rev-parse", "--absolute-git-dir"]), "northstar-backup");
  return path.join(HOME, "backup", path.basename(project));
}

function layout(work) {
  const files = {
    "AGENTS.md": "AGENTS.md",
    "CLAUDE.md": "CLAUDE.md",
    "GEMINI.md": "GEMINI.md",
    [`agents/rules/00-${NAME}.md`]: `.agents/rules/00-${NAME}.md`,
    "claude/agents/critic.md": ".claude/agents/critic.md",
    "claude/settings.json": ".claude/settings.json",
  };
  if (work !== "none") {
    for (const f of relFiles(path.join(TEMPLATES, "work"))) files[`work/${f}`] = `.work/${f}`;
  }
  return files;
}

// Check the whole write set, including files that repair touches after an upgrade.
function destinations(project, isRepo, policies, target, version) {
  const paths = [...releaseFiles(), ...OWN_FILES].map((f) => path.join(target, f));
  const dirs = [path.join(project, ".claude", "skills")];
  if (policies?.work !== "none") dirs.push(...["reports", "scratch"].map((d) => path.join(project, ".work", d)));
  const roots = new Set([project]);
  const keep = new Set();
  for (const f of Object.values(layout(policies?.work))) {
    const file = path.join(project, f);
    paths.push(file);
    if ((f.startsWith(".claude/") || !f.includes("/")) && linkedFile(file)) {
      keep.add(file);
      step(`keep linked ${f}`);
    }
  }
  if (isRepo) {
    const dir = sharedGitDir(project);
    roots.add(dir);
    const ignore = path.join(project, ".gitignore");
    if (filesInGit(project).includes(".gitignore") || keepsGitignore({ policies })) {
      keep.add(ignore);
      step("keep tracked .gitignore; put missing rules in .git/info/exclude");
    }
    paths.push(ignore, path.join(dir, "config"), ...["exclude", "commit-banned"].map((f) => path.join(dir, "info", f)));
    const place = hookPlace(project);
    if (!place.outside) for (const h of HOOKS) {
      const file = path.join(place.dir, h);
      paths.push(file);
      if (linkedFile(file)) {
        keep.add(file);
        step(`keep custom hook ${file}`);
      }
    }
  }
  const backup = backupRoot(project, isRepo, policies);
  const backups = [version, "hooks", "install"].map((d) => path.join(backup, d));
  const folders = new Set([...dirs, ...backups]);
  if (!isRepo && policies?.work === "none") roots.add(path.resolve(HOME));
  const checked = new Set();
  for (const file of [...paths, ...folders]) {
    if (keep.has(file)) continue;
    // The shared parents of hundreds of release files only need checking once.
    for (let dir = file; !checked.has(dir); dir = path.dirname(dir)) {
      checked.add(dir);
      if (isLink(dir)) throw new Error(`${dir} is a link; nothing was changed`);
      if (roots.has(path.resolve(dir))) break;
      if (dir !== file && exists(dir) && !fs.statSync(dir).isDirectory()) throw new Error(`${dir} is not a folder`);
    }
    if (!exists(file)) continue;
    const info = fs.statSync(file);
    if (folders.has(file) ? !info.isDirectory() : !info.isFile() || info.nlink > 1) throw new Error(`unexpected file type: ${file}`);
  }
  for (const dir of backups) {
    if (exists(dir) && walkLinks(dir)) throw new Error(`${dir} contains a link; nothing was changed`);
  }
  return paths.filter((file) => !keep.has(file));
}

function walkLinks(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).some((entry) =>
    entry.isSymbolicLink() || (entry.isDirectory() && walkLinks(path.join(dir, entry.name))));
}

const digest = (file) => crypto.createHash("sha256").update(fs.readFileSync(file)).digest("hex");
const fingerprint = (file) => isLink(file) ? `link:${fs.readlinkSync(file)}` : exists(file) ? digest(file) : null;

function firstInstall(project, isRepo, policies, paths, apply) {
  const root = backupRoot(project, isRepo, policies);
  const link = path.join(project, ".claude", "skills", NAME);
  const entries = [];
  const gitRoot = isRepo && sharedGitDir(project);
  const copy = path.join(".agents", "skills", NAME) + path.sep;
  if (!apply) step(`.agents/skills/${NAME}/ (${releaseFiles().length} files)`);
  for (const file of [...paths, link]) {
    if (HOOKS.includes(path.basename(file)) && hookOwner(file) === "theirs") {
      step(`keep custom hook ${file}`);
      continue;
    }
    if (file === link && (exists(link) || isLink(link))) continue;
    const before = fingerprint(file);
    const inGit = gitRoot && file.startsWith(gitRoot + path.sep);
    const rel = path.relative(inGit ? gitRoot : project, file);
    if (rel === ".." || rel.startsWith(".." + path.sep) || path.isAbsolute(rel)) throw new Error(`outside the project: ${file}`);
    if (before && !inGit && !rel.startsWith(copy) &&
        ![".gitignore", path.join(".claude", "settings.json")].includes(rel)) continue;
    entries.push({ rel, before, ...(inGit ? { root: "git" } : {}) });
  }
  const dir = path.join(root, "install", crypto.randomUUID());
  for (const { rel, before, root } of entries) {
    const inGit = root === "git";
    if (!apply && !rel.startsWith(copy)) {
      const name = inGit ? path.join(".git", rel) : rel;
      step(`${before ? "back up and update if needed" : "create"} ${name}`);
    }
    if (apply && before) keepAside(inGit ? gitRoot : project, rel, inGit ? path.join(dir, ".git") : dir);
  }
  if (!apply) return;
  install(project, isRepo, { policies });
  for (const entry of entries) entry.after = fingerprint(path.join(entry.root === "git" ? gitRoot : project, entry.rel));
  writeJson(path.join(dir, "undo.json"), { project, entries: entries.filter((e) => e.before !== e.after) });
}

function undo(project, isRepo, apply) {
  const roots = ["local", "none"].map((work) => backupRoot(project, isRepo, { work }));
  const records = [];
  for (const root of roots) {
    const dir = path.join(root, "install");
    if (!exists(dir)) continue;
    refuseLinks(path.dirname(root), [path.basename(root) + "/install"]);
    for (const name of fs.readdirSync(dir)) {
      if (!/^[0-9a-f-]{36}$/.test(name)) continue;
      refuseLinks(dir, [`${name}/undo.json`]);
      const file = path.join(dir, name, "undo.json");
      if (exists(file) && readJson(file).project === project) records.push(file);
    }
  }
  const record = records.sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
  if (!record) throw new Error("no first install to undo");
  const changes = [];
  const tracked = isRepo ? filesInGit(project) : [];
  const gitRoot = isRepo && sharedGitDir(project);
  for (const { rel, before, after, root } of readJson(record).entries) {
    const base = root === "git" ? gitRoot : project;
    if (!base || (root && root !== "git")) throw new Error("invalid undo root");
    if (rel === ".gitignore" && tracked.includes(rel)) {
      step("keep tracked .gitignore");
      continue;
    }
    const file = path.resolve(base, rel);
    const backupRel = root === "git" ? path.join(".git", rel) : rel;
    const saved = path.resolve(path.dirname(record), backupRel);
    if (!file.startsWith(base + path.sep) || !saved.startsWith(path.dirname(record) + path.sep)) throw new Error("invalid undo path");
    const link = !root && rel === path.join(".claude", "skills", NAME);
    refuseLinks(base, [path.relative(base, path.dirname(file)).split(path.sep).join("/")]);
    if (isLink(file) && !link) {
      step(`keep edited ${rel} (link)`);
      continue;
    }
    if (!isLink(file) && exists(file) && !fs.statSync(file).isFile()) {
      step(`keep edited ${rel}`);
      continue;
    }
    if (fingerprint(file) !== after || (!isLink(file) && exists(file) && fs.statSync(file).nlink > 1)) {
      step(`keep edited ${rel}`);
      continue;
    }
    if (before) {
      refuseLinks(path.dirname(record), [backupRel.split(path.sep).join("/")]);
      if (digest(saved) !== before) throw new Error(`backup changed: ${rel}`);
    }
    step(`${before ? "restore" : "remove"} ${rel}`);
    changes.push(() => before ? fs.copyFileSync(saved, file) : fs.unlinkSync(file));
  }
  if (!apply) return step(`apply with: northstar undo "${project}" --yes`);
  const done = path.join(path.dirname(record), "undone.json");
  if (exists(done) || isLink(done)) throw new Error("undo record already closed");
  for (const change of changes) change();
  fs.renameSync(record, done);
}

function init(project, isRepo, flags) {
  const target = path.join(project, ".agents", "skills", NAME);
  const legacy = path.join(project, ".agents", "skills", LEGACY);
  const source = exists(target) ? target : exists(legacy) ? legacy : target;
  refuseLinks(project, [`.agents/skills/${NAME}`, `.agents/skills/${LEGACY}`, ".claude/skills", ".agents/rules"]);
  refuseLinks(source, ["state.json"]);
  const file = path.join(source, "state.json");
  const state = exists(file) ? readJson(file) : null;
  const policies = { work: "local", docs: "", ...state?.policies };
  if (flags.has("--no-work")) policies.work = "none";
  for (const flag of flags) {
    if (!flag.startsWith("--docs")) continue;
    if (!/^--docs=(git|local)$/.test(flag)) throw new Error("use --docs=local or --docs=git");
    policies.docs = flag.slice(7);
  }
  const version = state ? (isVersion(state.version) ? state.version : "0.0.0") : "unknown";
  const paths = destinations(project, isRepo, policies, source, version);
  const apply = !flags.has("--plan") && (state || flags.has("--yes"));
  if (state && isRepo) filesInGit(project);
  if (!apply) {
    console.log(`Install plan for ${project} (work: ${policies.work}, docs: ${policies.docs || "undecided"})`);
    if (isRepo) {
      step("merge ignore rules in .git/info/exclude, preserve tracked .gitignore and custom hooks");
      if (policies.docs === "local") step(filesInGit(project).some((f) => f.startsWith("docs/")) ?
        "docs/ has tracked files; keep it visible" : "add /docs/ to the local exclude block");
    }
    if (!linkedFile(path.join(project, ".claude", "settings.json"))) step("add session-start sync to .claude/settings.json if missing");
    if (state) step(`update ${source} from ${state.version} to ${versionOf(SKILL_ROOT)}, backing up local edits`);
    else firstInstall(project, isRepo, policies, paths, false);
    const options = [...flags].filter((f) => f !== "--plan" && f !== "--yes").join(" ");
    return console.log(`northstar init "${project}" ${options ? options + " " : ""}--yes`);
  }
  if (!state) return firstInstall(project, isRepo, policies, paths, true);
  if (flags.has("--no-work") || [...flags].some((f) => f.startsWith("--docs="))) {
    state.policies = policies;
    writeJson(file, state);
    install(project, isRepo, { repair: true });
  }
  install(project, isRepo);
}

function install(project, isRepo, { repair = false, untrack = false, policies = {} } = {}) {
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
    const backup = path.join(backupRoot(project, isRepo, policies), "unknown");
    const differs = releaseFiles().filter((f) => exists(path.join(target, f)) && hashFile(path.join(target, f)) !== hashFile(path.join(SKILL_ROOT, f)));

    for (const f of differs) keepAside(target, f, backup);
    if (differs.length) step(`${differs.length} files that were already there kept in ${backup}`);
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
    for (const [from, to] of Object.entries(layout(policies.work))) {
      if (copyIfMissing(path.join(TEMPLATES, from), path.join(project, to))) created.push(to);
    }
    if (policies.work !== "none") {
      for (const dir of ["reports", "scratch"]) fs.mkdirSync(path.join(project, ".work", dir), { recursive: true });
    }
    step(`created: ${created.length ? created.join(", ") : "nothing new (existing files kept)"}`);
  }

  // 3. state.json: seeded once from the template and owner.local.json.
  const statePath = path.join(target, "state.json");
  if (!exists(statePath) && !repair) {
    const state = readJson(path.join(TEMPLATES, "state.json"));
    Object.assign(state.policies, policies);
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
  const backups = backupRoot(project, isRepo, state?.policies);

  if (isRepo) {
    const tracked = filesInGit(project);
    const gi = path.join(project, ".gitignore");
    const gitDir = sharedGitDir(project);
    const exclude = path.join(gitDir, "info", "exclude");
    const block = readLines(path.join(TEMPLATES, "git", "info-exclude")).filter(Boolean);
    if (state?.policies?.docs === "local") {
      if (tracked.some((f) => f.startsWith("docs/"))) step("docs/ has tracked files; not adding /docs/ to exclude");
      else block.splice(-1, 0, "/docs/");
    }

    const defaults = readLines(path.join(TEMPLATES, "git", "gitignore"));
    const names = [".env.example", ...defaults, ...block].filter((l) => l && !/^[#!]/.test(l));
    const probes = new Map(names.map((key) => [key.replace(/^\//, "").replace(/\/$/, "/x"), key]));
    const result = git(project, ["check-ignore", "--verbose", "--no-index", "-z", "--stdin"], { input: [...probes.keys()].join("\0") + "\0" });
    const previous = readLines(exclude);
    const managed = new Set();
    for (const [begin, end] of [[EXCLUDE_BEGIN, EXCLUDE_END], [`# >>> ${LEGACY}`, `# <<< ${LEGACY}`]]) {
      const start = previous.findIndex((l) => l.startsWith(begin));
      const stop = previous.findIndex((l, i) => i > start && l.startsWith(end));
      if (start >= 0 && stop > start) for (let i = start; i <= stop; i++) managed.add(i + 1);
    }
    const unmanaged = previous.filter((_, i) => !managed.has(i + 1));
    const ignored = new Set();
    // Verbose output gives the winning source, line, pattern and probe, including negations.
    const fields = result.split("\0");
    for (let i = 0; i + 3 < fields.length; i += 4) {
      const [source, line, pattern, probe] = fields.slice(i, i + 4);
      if (pattern.startsWith("!")) continue;
      if (path.resolve(project, source) === path.resolve(exclude) && managed.has(Number(line))) continue;
      ignored.add(probes.get(probe));
    }
    const locked = tracked.includes(".gitignore") || keepsGitignore(state);
    const before = linkedFile(gi) ? [] : readLines(gi);
    // Our own later rule can win the probe, so the project's lines in the exclude file are read as well.
    const hidden = (lines) => lines.some((l) => /^(?![#!]).*\.env\.example\s*$/.test(l));
    const hidesExample = ignored.has(".env.example") || hidden(before) || hidden(unmanaged) ||
      (unmanaged.some((l) => /^\/?\.env\.?\*\s*$/.test(l)) && !unmanaged.some((l) => l.trim() === "!.env.example"));
    for (let i = block.length - 2; i > 0; i--) {
      const key = block[i];
      if (ignored.has(key)) block.splice(i, 1);
    }
    const missing = [".env", ".env.*"].filter((name) => !ignored.has(name));
    const self = !locked && !ignored.has(".gitignore");
    if (!locked && !exists(gi)) {
      const lines = defaults.filter((l) => {
        if (l === "!.env.example") return !hidesExample && missing.includes(".env.*");
        return !l || /^[#!]/.test(l) || !ignored.has(l);
      });
      writeIgnore(gi, lines);
      step("wrote .gitignore from the template");
    } else {
      let lines = self ? [".gitignore", ...before] : [...before];
      lines.push(...missing);
      if (missing.includes(".env.*") && !hidesExample) lines = [...lines.filter((l) => l.trim() !== "!.env.example"), "!.env.example"];
      if (locked) {
        block.splice(-1, 0, ...missing);
        if (missing.includes(".env.*") && !hidesExample) block.splice(-1, 0, "!.env.example");
      } else if (lines.join("\n") !== before.join("\n")) writeIgnore(gi, lines);
    }
    if (unmanaged.length && unmanaged.at(-1) !== "") unmanaged.push("");
    writeIgnore(exclude, [...unmanaged, ...block]);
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
          keepAside(place.dir, hook, path.join(backups, "hooks"));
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
  console.log(repair ? "done." : "done. Next: rules/setup.md, Install, from \"Fill AGENTS.md\" in step 5.");
}

const SESSION_HOOK = `node "$CLAUDE_PROJECT_DIR/.agents/skills/${NAME}/scripts/cli.mjs" sync --quiet`;

function hasSessionHook(project) {
  const file = path.join(project, ".claude", "settings.json");
  return exists(file) && fs.readFileSync(file, "utf8").includes(`${NAME}/scripts/cli.mjs`);
}

// Claude Code runs the sync at session start; other tools follow the line in AGENTS.md.
function addSessionHook(project) {
  const file = path.join(project, ".claude", "settings.json");
  if (linkedFile(file) || hasSessionHook(project)) return;
  let settings = {};
  if (exists(file)) {
    try {
      settings = readJson(file);
    } catch {
      step(".claude/settings.json is not valid JSON: session-start sync not added");
      return;
    }
  }
  if (!settings || typeof settings !== "object" || Array.isArray(settings) ||
      (settings.hooks != null && (typeof settings.hooks !== "object" || Array.isArray(settings.hooks))) ||
      (settings.hooks?.SessionStart != null && !Array.isArray(settings.hooks.SessionStart))) {
    step(".claude/settings.json has a custom hook layout: session-start sync not added");
    return;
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

  const roots = ["rules", "models", "templates", "scripts", "showcase"];
  const masterEntries = new Set([
    ...COPY_ENTRIES, ".claude-plugin", ".github", "commands", "hooks", "showcase", "README.md",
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
    for (const m of text.matchAll(/\]\(([^)#\s]+)(#[^)]*)?\)/g)) {
      const t = m[1];
      if (/^(https?:|mailto:)/.test(t) || t.includes("<")) continue;
      check(exists(path.join(dir, t)), `${rel} -> link ${t}`);
    }
    for (const m of text.matchAll(backticked)) {
      const p = m[2].replace(/[),.;:]+$/, "");
      if (/[<*]/.test(p)) continue;
      const found = exists(path.join(SKILL_ROOT, p));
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
  const global = path.join(TEMPLATES, "global.md");
  check(exists(global) && fs.readFileSync(global, "utf8").trim().split(/\s+/).length <= 220, "templates/global.md within 220 words");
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
  if (state?.policies?.work !== "none") for (const f of [".work/PLAN.md", ".work/BRIEF.md", ".work/security/PROFILE.md"]) {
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
  if (!filesInGit(project).includes(".gitignore") && !keepsGitignore(state)) {
    check(git(project, ["check-ignore", "-q", "--no-index", ".gitignore"]) !== null, ".gitignore is ignored");
  }
  const gitDir = sharedGitDir(project);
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
    if (isLink(to)) throw new Error(`${to} is a link`);
    if (hashFile(to) === hashFile(from)) return;
    to = path.join(backup, `${rel}.${n}`);
  }
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to, fs.constants.COPYFILE_EXCL);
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
  const backup = path.join(backupRoot(project, isRepo, state.policies), from);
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
  destinations(project, isRepo, state.policies, target, from);
  for (const rel of keep) keepAside(target, rel, backup);
  for (const rel of remove) fs.rmSync(path.join(target, rel));
  removeEmptyFolders(target);
  copyRelease(target);
  writeManifest(target);
  step(`updated the project copy ${from} -> ${to}`);
  if (keep.length) step(`${keep.length} files with local changes kept in ${backup}`);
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
    const gitDir = sharedGitDir(project);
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

// --- machine rules -------------------------------------------------------------------

const GLOBAL_BEGIN = "<!-- >>> northstar -->";
const GLOBAL_END = "<!-- <<< northstar -->";

function section(text) {
  const start = text.indexOf(GLOBAL_BEGIN);
  const end = text.indexOf(GLOBAL_END);
  if (start < 0 && end < 0) return "";
  if (start < 0 || end < start || start !== text.lastIndexOf(GLOBAL_BEGIN) || end !== text.lastIndexOf(GLOBAL_END)) {
    throw new Error("ambiguous Northstar markers");
  }
  return text.slice(start, end + GLOBAL_END.length);
}

function globalRules(flags) {
  const home = os.homedir();
  const tools = {
    claude: [".claude", "CLAUDE.md", "settings.json", ".claude/skills"],
    codex: [".codex", "AGENTS.md", "config.toml", ".agents/skills"],
    gemini: [".gemini", "GEMINI.md", "settings.json", ".gemini/skills"],
  };
  const selected = [...flags].find((f) => f.startsWith("--tools="));
  if ([...flags].filter((f) => f.startsWith("--tools")).length > 1) throw new Error("use a single --tools list");
  if (flags.has("--tools")) throw new Error("use --tools=claude,codex,gemini");
  const names = selected ? selected.slice(8).split(",") : Object.keys(tools);
  if (names.some((n) => !Object.hasOwn(tools, n))) throw new Error("choose --tools=claude,codex,gemini");
  const apply = flags.has("--yes") && !flags.has("--plan");
  const revert = flags.has("--undo");
  const body = fs.readFileSync(path.join(TEMPLATES, "global.md"), "utf8").trim();
  const block = section(body) || [GLOBAL_BEGIN, body, GLOBAL_END].join("\n");
  const root = path.join(HOME, "backup");
  const dir = path.join(root, new Date().toISOString().replace(/:/g, "-"));
  const changes = [];
  const skills = new Map();
  let failed = false;
  for (const [name, [folder, rule, config, library]] of Object.entries(tools)) {
    const base = path.join(home, folder);
    if (exists(base) && !fs.statSync(base).isDirectory()) throw new Error(`${base} is not a folder`);
    const file = path.join(base, rule);
    const settings = path.join(base, config);
    const skillDir = path.join(home, library);
    const size = (p) => exists(p) ? `${fs.statSync(p).size} bytes` : "missing";
    console.log(`${name === "gemini" ? "gemini/Antigravity" : name}: ${exists(base) ? "present" : "missing"}`);
    step(`${config}: ${size(settings)}`);
    const list = exists(skillDir) ? fs.readdirSync(skillDir, { withFileTypes: true })
      .filter((e) => e.isDirectory() || e.isSymbolicLink()).map((e) => e.name) : [];
    step(`${library}: ${list.join(", ") || (exists(skillDir) ? "empty" : "missing")}`);
    for (const skill of list) {
      if (skills.has(skill)) step(`duplicate skill ${skill}: ${skills.get(skill)} and ${library}`);
      else skills.set(skill, library);
    }
    if (isLink(base) || isLink(file) || (exists(file) && fs.statSync(file).nlink > 1)) {
      step(`${rule} is a link; skipped`);
      continue;
    }
    const text = exists(file) ? fs.readFileSync(file, "utf8") : "";
    let current;
    try {
      current = section(text);
    } catch (error) {
      step(`${name} (${rule}): ${error.message}; skipped`);
      if (apply && names.includes(name)) failed = true;
      continue;
    }
    step(`${rule}: ${size(file)}, Northstar ${!current ? "absent" : current === block ? "current" : "outdated"}`);
    if (!exists(base) || !names.includes(name)) continue;
    let replacement = block;
    let separator = text && !text.endsWith("\n") ? "\n" : "";
    let created = !exists(file);
    let metadata;
    if (revert) {
      if (!current) continue;
      refuseLinks(HOME, ["backup"]);
      const last = exists(root) && fs.readdirSync(root).sort().reverse().find((id) => {
        if (!/^\d{4}-\d\d-\d\dT/.test(id)) return false;
        refuseLinks(root, [`${id}/${rule}.json`, `${id}/${rule}`]);
        return exists(path.join(root, id, rule + ".json"));
      });
      if (!last) throw new Error(`no backup for ${file}; nothing was changed`);
      metadata = path.join(root, last, rule + ".json");
      const meta = readJson(metadata);
      created = meta.created;
      separator = meta.separator === "\n" ? "\n" : "";
      replacement = created ? "" : section(fs.readFileSync(path.join(root, last, rule), "utf8"));
    }
    let next = current ? text.replace(current, () => replacement) : text + separator + block + "\n";
    if (revert && !replacement) {
      const start = text.indexOf(current);
      const left = text.slice(0, start);
      const right = text.slice(start + current.length).replace(/^\r?\n/, "");
      next = left.slice(0, left.length - (!right && separator && left.endsWith(separator) ? 1 : 0)) + right;
    }
    if (next === text && !revert) continue;
    step(`${revert ? "restore" : "update"} Northstar section in ${file}`);
    changes.push({ file, rule, next, separator, created, metadata });
  }
  for (const [name, folder] of Object.entries({ Cursor: ".cursor", Windsurf: ".windsurf", Copilot: ".copilot", OpenCode: ".config/opencode" })) {
    if (exists(path.join(home, folder))) step(`${name} present`);
  }
  if (!apply) return step(`apply with: northstar global${revert ? " --undo" : ""}${selected ? " " + selected : ""} --yes`);
  if (failed) process.exitCode = 1;
  if (!changes.length) return;
  if (!revert) {
    refuseLinks(HOME, ["backup"]);
    fs.mkdirSync(root, { recursive: true });
    fs.mkdirSync(dir);
    for (const { file, rule, created, separator } of changes) {
      if (!created) fs.copyFileSync(file, path.join(dir, rule), fs.constants.COPYFILE_EXCL);
      writeJson(path.join(dir, rule + ".json"), { created, separator });
    }
  }
  for (const { file, next, created, metadata } of changes) {
    if (revert && created && !next) fs.unlinkSync(file);
    else fs.writeFileSync(file, next, "utf8");
    if (revert) fs.renameSync(metadata, metadata + ".undone");
  }
}

// --- entry ---------------------------------------------------------------------------

const USAGE = `usage: northstar <init|undo|global|repair|sync|update-done|fetch|propose|link-skills|untrack|verify|session-check> [project]`;

function main(argv) {
  const [command, ...rest] = argv;
  const flags = new Set(rest.filter((a) => a.startsWith("--")));
  const args = rest.filter((a) => !a.startsWith("--"));
  const projectArg = args[0];
  switch (command) {
    case "init":
    case "install": {
      const { project, isRepo } = resolveProject(projectArg);
      init(project, isRepo, flags);
      return 0;
    }
    case "undo": {
      const { project, isRepo } = resolveProject(projectArg);
      undo(project, isRepo, flags.has("--yes") && !flags.has("--plan"));
      return 0;
    }
    case "global":
      globalRules(flags);
      return process.exitCode || 0;
    case "repair": {
      const { project, isRepo } = resolveProject(projectArg);
      const current = path.join(project, ".agents", "skills", NAME);
      const old = path.join(project, ".agents", "skills", LEGACY);
      const target = exists(current) || !exists(old) ? current : old;
      refuseLinks(project, [`.agents/skills/${NAME}/state.json`, `.agents/skills/${LEGACY}/state.json`, ".claude/skills"]);
      const file = path.join(target, "state.json");
      destinations(project, isRepo, exists(file) ? readJson(file).policies : {}, target, "hooks");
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
