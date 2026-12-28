#!/usr/bin/env node
// End-to-end test of install, sync, upgrade and propose against throwaway releases.
// Uses temporary folders only; never touches ~/.northstar or the network.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

// Without an argument, runs its four independent parts side by side.
const PARTS = ["releases", "upgrade", "propose", "ignore", "team"];
const part = process.argv[2];
if (!part) {
  const codes = await Promise.all(PARTS.map((p) => new Promise((done) => {
    spawn(process.execPath, [fileURLToPath(import.meta.url), p], { stdio: "inherit" }).on("close", done);
  })));
  process.exit(codes.some(Boolean) ? 1 : 0);
}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "northstar-test-"));
const home = path.join(tmp, "home");
const upstream = path.join(tmp, "upstream");
const env = { ...process.env, NORTHSTAR_HOME: home, NORTHSTAR_REPO: upstream };
delete env.CLAUDE_PROJECT_DIR;

const git = (cwd, ...args) =>
  execFileSync("git", ["-C", cwd, "-c", "user.name=test", "-c", "user.email=test@example.com", "-c", "core.autocrlf=false", ...args], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
const read = (...p) => fs.readFileSync(path.join(...p), "utf8");
const write = (text, ...p) => {
  fs.mkdirSync(path.dirname(path.join(...p)), { recursive: true });
  fs.writeFileSync(path.join(...p), text);
};
const cli = (root, args, extra = {}) => spawnSync(process.execPath, [path.join(root, "scripts", "cli.mjs"), ...args], { encoding: "utf8", env: { ...env, ...extra } });
const copyOf = (project) => path.join(project, ".agents", "skills", "northstar");
const stateOf = (project) => JSON.parse(read(copyOf(project), "state.json"));

function release(version, changelog, change = () => {}) {
  write(version + "\n", upstream, "VERSION");
  write(`# Changelog\n\n## ${version} - 2026-01-01\n\n${changelog}\n\n${read(upstream, "CHANGELOG.md").replace(/^# Changelog\s*/, "")}`, upstream, "CHANGELOG.md");
  change();
  git(upstream, "add", "-A", "-f");
  git(upstream, "commit", "-qm", `release ${version}`);
  git(upstream, "tag", `v${version}`);
}

function project(name) {
  const dir = path.join(tmp, name);
  fs.mkdirSync(dir);
  git(dir, "init", "-q");
  return dir;
}

let count = 0;
const test = (name, fn) => {
  fn();
  count++;
  console.log(`  ok ${name}`);
};

try {
  // The working tree becomes a private upstream with one release.
  for (const entry of fs.readdirSync(ROOT)) {
    if ([".git", ".work", "model-test", "node_modules", "owner.local.json", "showcase", "docs", "skills", ".gitignore", "AGENTS.md", "CLAUDE.md", "GEMINI.md"].includes(entry)) continue;
    fs.cpSync(path.join(ROOT, entry), path.join(upstream, entry), { recursive: true });
  }
  git(upstream, "init", "-q");
  write("# Changelog\n", upstream, "CHANGELOG.md");
  release("90.0.0", "- First.");

  if (part === "releases") releases();
  if (part === "upgrade") upgrade();
  if (part === "propose") lessons();
  if (part === "ignore") ignoreRules();
  if (part === "team") teamRules();
  console.log(`sync test, ${part}: all ${count} passed`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5 });
}

function releases() {
  const app = project("sampleapp");
  test("init installs, with a session hook and a manifest", () => {
    write('{"permissions":{"allow":["Bash(ls:*)"]}}', app, ".claude", "settings.json");
    const r = cli(upstream, ["init", app]);
    assert.equal(r.status, 0, r.stderr);
    const settings = JSON.parse(read(app, ".claude", "settings.json"));
    assert.deepEqual(settings.permissions.allow, ["Bash(ls:*)"]);
    assert.match(settings.hooks.SessionStart[0].hooks[0].command, /sync --quiet/);
    assert.ok(fs.existsSync(path.join(copyOf(app), ".manifest.json")));
  });

  test("sync is quiet when the project is current", () => {
    const r = cli(copyOf(app), ["sync", app, "--quiet"]);
    assert.equal(r.status + r.stdout, "0");
  });

  test("the project copy leaves out our skills and the maintainer's files", () => {
    for (const f of ["skills", "scripts/retired.json", "scripts/test-sync.mjs", "MAINTENANCE.md"]) assert.ok(!fs.existsSync(path.join(copyOf(app), f)), f);
  });

  write("my rules\n", app, "AGENTS.md");
  write("edited in place\n", copyOf(app), "rules", "publishing.md");
  write("project note\n", copyOf(app), "rules", "our-note.md");
  write("same name, our text\n", copyOf(app), "rules", "extra.md");
  release("90.1.0", "- New rule.\n- Projects: add the new line.", () => {
    write("new\n", upstream, "rules", "extra.md");
    fs.rmSync(path.join(upstream, "rules", "skills.md"));
  });
  const kept = (...p) => path.join(app, ".work", "northstar-backup", ...p);

  test("the daily limit holds a new release back until the next check", () => {
    cli(copyOf(app), ["sync", app, "--quiet"]);
    assert.equal(stateOf(app).version, "90.0.0");
  });

  test("no release installs itself, whatever the old policy says", () => {
    for (const updates of ["ask", "auto", "notify"]) {
      const s = stateOf(app);
      s.policies.updates = updates;
      write(JSON.stringify(s), copyOf(app), "state.json");
      fs.rmSync(path.join(home, "check.json"), { force: true });
      assert.match(cli(copyOf(app), ["sync", app, "--quiet"]).stdout, /90\.1\.0 is available/);
      assert.match(cli(copyOf(app), ["sync", app, "--force"]).stdout, /90\.1\.0 is available/);
      assert.equal(stateOf(app).version, "90.0.0");
    }
  });

  test("an accepted release keeps project work", () => {
    const r = cli(copyOf(app), ["sync", app, "--accept"]);
    assert.match(r.stdout, /90\.0\.0 -> 90\.1\.0/, r.stderr);
    assert.equal(stateOf(app).policies.updates, "ask");
    assert.equal(stateOf(app).version, "90.1.0");
    assert.deepEqual(stateOf(app).pending, { from: "90.0.0", to: "90.1.0" });
    assert.equal(read(app, "AGENTS.md"), "my rules\n");
    assert.equal(read(copyOf(app), "rules", "extra.md"), "new\n");
    assert.ok(!fs.existsSync(path.join(copyOf(app), "rules", "skills.md")), "removed upstream");
    assert.equal(read(kept("90.0.0"), "rules", "publishing.md"), "edited in place\n");
    assert.equal(read(kept("90.0.0"), "rules", "extra.md"), "same name, our text\n");
    const files = fs.readdirSync(kept("90.0.0"), { recursive: true }).filter((f) => String(f).endsWith(".md"));
    assert.equal(files.length, 2, "only changed files are kept aside");
  });

  test("a yes for one version does not install another", () => {
    const s = stateOf(app);
    write(JSON.stringify({ ...s, version: "90.0.0" }), copyOf(app), "state.json");
    const r = cli(copyOf(app), ["sync", app, "--accept=90.0.5"]);
    assert.match(r.stdout, /Nothing was installed/, r.stderr);
    assert.equal(stateOf(app).version, "90.0.0");
    write(JSON.stringify(s), copyOf(app), "state.json");
  });

  test("a file the project added survives two updates", () => {
    assert.equal(read(copyOf(app), "rules", "our-note.md"), "project note\n");
    release("90.2.0", "- Fix.");
    cli(copyOf(app), ["sync", app, "--accept=90.2.0"]);
    assert.equal(stateOf(app).version, "90.2.0");
    assert.equal(read(copyOf(app), "rules", "our-note.md"), "project note\n");
  });

  test("an interrupted update runs again and does not overwrite the first backup", () => {
    const s = stateOf(app);
    s.version = "90.0.0";
    write(JSON.stringify(s), copyOf(app), "state.json");
    write("edited later\n", copyOf(app), "rules", "publishing.md");
    assert.equal(cli(upstream, ["init", app]).status, 0);
    assert.equal(stateOf(app).version, "90.2.0");
    assert.equal(read(kept("90.0.0"), "rules", "publishing.md"), "edited in place\n");
    assert.equal(read(kept("90.0.0"), "rules", "publishing.md.2"), "edited later\n");
  });

  test("repair keeps links that are not ours", () => {
    const skills = path.join(app, ".claude", "skills");
    const gone = path.join(tmp, "gone");
    const old = path.join(app, ".agents", "skills", "old");
    fs.mkdirSync(gone);
    fs.mkdirSync(old);
    fs.symlinkSync(gone, path.join(skills, "theirs"), "junction");
    fs.symlinkSync(old, path.join(skills, "old"), "junction");
    fs.rmdirSync(gone);
    fs.rmdirSync(old);
    cli(copyOf(app), ["repair", app]);
    assert.deepEqual(fs.readdirSync(skills).sort(), ["northstar", "theirs"]);
  });

  test("update-done clears the pending note", () => {
    cli(copyOf(app), ["update-done", app]);
    assert.equal(stateOf(app).pending, null);
    assert.equal(cli(copyOf(app), ["sync", app, "--quiet"]).stdout, "");
  });

  test("a major release waits for the owner", () => {
    release("91.0.0", "- Big change.");
    fs.rmSync(path.join(home, "check.json"));
    const r = cli(copyOf(app), ["sync", app, "--quiet"]);
    assert.match(r.stdout, /91\.0\.0 is available/);
    assert.equal(stateOf(app).version, "90.2.0");
    assert.equal(cli(copyOf(app), ["sync", app, "--major"]).status, 0);
    assert.equal(stateOf(app).version, "91.0.0");
  });

  test("policy off stays silent, a broken state file is reported", () => {
    release("91.0.1", "- Fix.");
    const set = (updates) => {
      const s = stateOf(app);
      s.policies.updates = updates;
      write(JSON.stringify(s), copyOf(app), "state.json");
      fs.rmSync(path.join(home, "check.json"), { force: true });
    };
    set("off");
    assert.equal(cli(copyOf(app), ["sync", app, "--quiet"]).stdout, "");
    const good = read(copyOf(app), "state.json");
    write("{ broken", copyOf(app), "state.json");
    const r = cli(copyOf(app), ["sync", app, "--quiet"]);
    assert.equal(r.status, 0);
    assert.match(r.stdout, /not valid JSON/);
    write(good, copyOf(app), "state.json");
    set("ask");
  });

  test("a failing network never breaks a session", () => {
    fs.rmSync(path.join(home, "check.json"), { force: true });
    const r = cli(copyOf(app), ["sync", app, "--quiet"], { NORTHSTAR_REPO: path.join(tmp, "missing") });
    assert.equal(r.status, 0);
    assert.notEqual(cli(copyOf(app), ["fetch", "--force"], { NORTHSTAR_REPO: path.join(tmp, "missing") }).status, 0);
  });

}

function ignoreRules() {
  test("a project can keep .gitignore in git", () => {
    const pub = project("publicapp");
    write("node_modules\n.env\n.env.*\n!.env.example\ndist\n", pub, ".gitignore");
    cli(upstream, ["init", pub]);
    const s = stateOf(pub);
    s.policies.gitignore = "tracked";
    write(JSON.stringify(s), copyOf(pub), "state.json");
    const own = "node_modules\n.env\n.env.*\n!.env.example\ndist\n";
    write(own, pub, ".gitignore");
    git(pub, "add", ".gitignore");
    git(pub, "commit", "-qm", "chore: add ignore rules");
    assert.equal(cli(copyOf(pub), ["untrack", pub]).status, 0);
    assert.equal(cli(copyOf(pub), ["repair", pub]).status, 0);
    assert.equal(read(pub, ".gitignore"), own);
    assert.match(git(pub, "ls-files"), /^\.gitignore$/m);
    assert.doesNotMatch(cli(copyOf(pub), ["verify", pub]).stdout, /\.gitignore|kitchen files/);
    write("notes\n", pub, "AGENTS.md");
    git(pub, "add", "-f", "AGENTS.md");
    assert.throws(() => git(pub, "commit", "-qm", "docs: add notes"));
    assert.match(cli(copyOf(pub), ["verify", pub]).stdout, /kitchen files tracked by git \(1 found\)/);
  });
}

function teamRules() {
  const ignored = (dir, file) => spawnSync("git", ["-C", dir, "check-ignore", "-q", "--no-index", file]).status === 0;

  test("untrack says so when git refuses", () => {
    const app = project("lockedapp");
    cli(upstream, ["init", app]);
    write("notes\n", app, ".work", "öneri.md");
    git(app, "add", "-f", ".work/öneri.md");
    const lock = path.join(app, ".git", "index.lock");
    fs.writeFileSync(lock, "");
    const r = cli(copyOf(app), ["untrack", app]);
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /still in git/);
    assert.doesNotMatch(r.stdout, /untracked/);
    fs.rmSync(lock);
    assert.equal(cli(copyOf(app), ["untrack", app]).status, 0);
    assert.equal(git(app, "ls-files"), "");
    assert.ok(fs.existsSync(path.join(app, ".work", "öneri.md")));
  });

  test("the project's choice for .env.example stays", () => {
    const hidden = project("hiddenexample");
    write("node_modules\n.env.example\n", hidden, ".gitignore");
    cli(upstream, ["init", hidden]);
    cli(copyOf(hidden), ["repair", hidden]);
    assert.ok(ignored(hidden, ".env.example"));
    assert.ok(ignored(hidden, ".env") && ignored(hidden, ".env.local"));
    const elsewhere = project("hiddenelsewhere");
    write(".env.example\n", elsewhere, ".git", "info", "exclude");
    cli(upstream, ["init", elsewhere]);
    assert.ok(ignored(elsewhere, ".env.example"));
    const nested = project("nestedexample");
    write("services/api/.env.example\n", nested, ".gitignore");
    cli(upstream, ["init", nested]);
    assert.ok(ignored(nested, "services/api/.env.example"));
    const open = project("openexample");
    write("node_modules\n", open, ".gitignore");
    cli(upstream, ["init", open]);
    assert.ok(!ignored(open, ".env.example"));
    assert.ok(ignored(open, ".env") && ignored(open, ".env.local"));
  });

  test("a human co-author stays, an AI one goes", () => {
    const app = project("pairapp");
    cli(upstream, ["init", app]);
    const people = ["Ayşe Demir <ayse@example.com>", "Claude Dupont <claude@example.org>", "Devin Carter <devin@example.org>", "Claude Ainsworth <claude@example.org>", "Gemini Clifford <g@example.org>", "Jane Doe <jane@openai.com>"];
    const tools = ["Claude <noreply@anthropic.com>", "Claude Opus 5.6 (1M context) <noreply@anthropic.com>", "Cursor <cursoragent@cursor.com>", "Copilot <175728472+Copilot@users.noreply.github.com>", "gemini-cli <x@example.com>", "Codex <codex@openai.com>", "OpenAI ChatGPT <bot@example.org>", "Claude Sonnet 5.6 <bot@example.org>", "GitHub Copilot <bot@example.org>", "google-labs-jules[bot] <1+google-labs-jules[bot]@users.noreply.github.com>", "Devin AI <158243242+devin-ai-integration[bot]@users.noreply.github.com>", "aider (gpt-6) <aider@aider.chat>"];
    write("x\n", app, "README.md");
    git(app, "add", "README.md");
    git(app, "commit", "-qm", "docs: add readme", "-m", [...people, ...tools].map((p, i) => `${i % 2 ? "Co-authored-by" : "Co-Authored-By"}: ${p}`).join("\n"));
    const left = git(app, "log", "-1", "--format=%B").split("\n").filter((l) => /^co-authored-by:/i.test(l)).map((l) => l.replace(/^[^:]*: /, ""));
    assert.deepEqual(left, people);
    write("y\n", app, "README.md");
    assert.throws(() => git(app, "commit", "-qam", "Co-authored-by: handoff"), "only a line with an address is a person");
  });

  test("secrets in folders with special letters are stopped", () => {
    const app = project("accentapp");
    cli(upstream, ["init", app]);
    for (const file of ["ödeme/.env", "ödeme/.env.local", "ödeme/sunucu.pem", "şifre.key", ".work/öneri.md"]) {
      write("x\n", app, file);
      git(app, "add", "-f", file);
      assert.throws(() => git(app, "commit", "-qm", "chore: add file"), /must stay local/, file);
      git(app, "rm", "-q", "--cached", file);
    }
    write("x\n", app, "ödeme", ".env.example");
    write("x\n", app, "ödeme", "sayfa.html");
    git(app, "add", "-f", "ödeme/.env.example", "ödeme/sayfa.html");
    git(app, "commit", "-qm", "feat: add payment page");
  });

  test("a repository with a very long file list installs", () => {
    const large = project("largeapp");
    const blob = execFileSync("git", ["-C", large, "hash-object", "-w", "--stdin"], { input: "x", encoding: "utf8" }).trim();
    const names = Array.from({ length: 9000 }, (_, i) => `src/${"long-folder-name/".repeat(7)}${i}.txt`);
    assert.ok(names.join("\n").length > 1 << 20);
    execFileSync("git", ["-C", large, "update-index", "--add", "--index-info"], { input: names.map((n) => `100644 ${blob}\t${n}\n`).join("") });
    const r = cli(upstream, ["init", large]);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(stateOf(large).policies.agents_md, "local");
  });

  test("rule files a team already keeps in git stay there", () => {
    const team = project("teamapp");
    write("node_modules\n.env\n.env.*\n!.env.example\n", team, ".gitignore");
    write("team rules\n", team, "AGENTS.md");
    git(team, "add", ".gitignore", "AGENTS.md");
    git(team, "commit", "-qm", "chore: start");
    assert.equal(cli(upstream, ["init", team]).status, 0);
    assert.equal(git(team, "status", "--porcelain"), "", "nothing in git changed");
    assert.deepEqual([stateOf(team).policies.gitignore, stateOf(team).policies.agents_md], ["tracked", "tracked"]);
    write("team rules, second version\n", team, "AGENTS.md");
    git(team, "commit", "-qam", "docs: update AGENTS.md");
    assert.equal(cli(copyOf(team), ["untrack", team]).status, 0);
    assert.equal(git(team, "ls-files"), ".gitignore\nAGENTS.md\n");
    assert.match(cli(copyOf(team), ["verify", team]).stdout, /^(?![\s\S]*kitchen files tracked)/);
    write("mine\n", team, "CLAUDE.md");
    git(team, "add", "-f", "CLAUDE.md");
    assert.throws(() => git(team, "commit", "-qm", "docs: add notes"), "other local files stay local");
  });
}

function upgrade() {
  test("an update stops before writing through a link", () => {
    const app = project("linkedapp");
    assert.equal(cli(upstream, ["init", app]).status, 0);
    const outside = path.join(tmp, "outside");
    write("not northstar's\n", outside, "quality.md");
    fs.rmSync(path.join(copyOf(app), "rules"), { recursive: true });
    fs.symlinkSync(outside, path.join(copyOf(app), "rules"), "junction");
    write(JSON.stringify({ ...stateOf(app), version: "89.0.0" }), copyOf(app), "state.json");
    const before = read(copyOf(app), "SKILL.md");
    write(before + "edited\n", copyOf(app), "SKILL.md");
    const r = cli(upstream, ["init", app]);
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /is a link/);
    assert.equal(read(outside, "quality.md"), "not northstar's\n");
    assert.equal(read(copyOf(app), "SKILL.md"), before + "edited\n");
    assert.equal(stateOf(app).version, "89.0.0");
  });

  test("a folder without state.json keeps its files", () => {
    const app = project("nostate");
    write("somebody's text\n", copyOf(app), "rules", "quality.md");
    assert.equal(cli(upstream, ["init", app]).status, 0);
    assert.equal(read(app, ".work", "northstar-backup", "unknown", "rules", "quality.md"), "somebody's text\n");
  });

  test("existing hooks, a shared hook folder and the git identity stay", () => {
    const app = project("hookapp");
    write("#!/bin/sh\n# checks for northstar app\nexit 0\n", app, ".git", "hooks", "pre-commit");
    git(app, "config", "user.email", "team@example.com");
    cli(upstream, ["init", app]);
    write(JSON.stringify({ ...stateOf(app), owner: { git_email: "owner@example.com", git_name: "Owner" } }), copyOf(app), "state.json");
    cli(copyOf(app), ["repair", app]);
    assert.match(read(app, ".git", "hooks", "pre-commit"), /checks for northstar app/);
    assert.match(read(app, ".git", "hooks", "commit-msg"), /^# northstar commit-msg:/m);
    assert.equal(git(app, "config", "--local", "user.email").trim(), "team@example.com");
    const shared = project("sharedhooks");
    git(shared, "config", "core.hooksPath", path.join(tmp, "hooks"));
    cli(upstream, ["init", shared]);
    assert.ok(!fs.existsSync(path.join(tmp, "hooks")));
    assert.doesNotMatch(cli(copyOf(shared), ["sync", shared, "--quiet"]).stdout, /hooks/);
  });

  test("a damaged version cannot move the backup, a missing manifest is rebuilt", () => {
    const app = project("damaged");
    cli(upstream, ["init", app]);
    write("ours\n", copyOf(app), "rules", "quality.md");
    write(JSON.stringify({ ...stateOf(app), version: "../../../out" }), copyOf(app), "state.json");
    assert.equal(cli(upstream, ["init", app]).status, 0);
    assert.equal(read(app, ".work", "northstar-backup", "0.0.0", "rules", "quality.md"), "ours\n");
    fs.rmSync(path.join(copyOf(app), ".manifest.json"));
    assert.equal(cli(upstream, ["init", app]).status, 0);
    assert.ok(fs.existsSync(path.join(copyOf(app), ".manifest.json")));
  });

  test("init upgrades a copy from before manifests, old name included", () => {
    const old = project("oldapp");
    const legacy = path.join(old, ".agents", "skills", "project-os");
    write(JSON.stringify({ skill: "project-os", version: "3.0.0", project: { name: "oldapp" }, owner: { language: "tr" }, policies: { push: "ask" }, upstream: { write_back: "direct" } }), legacy, "state.json");
    write("---\nname: x\n---\n", legacy, "SKILL.md");
    write("old\n", legacy, "scripts", "install.ps1");
    write("term one\n# owner-specific\nprivate-term\n", old, ".git", "info", "commit-banned");
    const r = cli(upstream, ["init", old]);
    assert.equal(r.status, 0, r.stderr);
    const s = stateOf(old);
    assert.equal(s.version, "90.0.0");
    assert.equal(s.owner.language, "tr");
    assert.equal(s.upstream.write_back, "direct");
    assert.equal(s.policies.updates, "ask");
    assert.ok(!fs.existsSync(legacy));
    // No release list knows this file, so it may be the project's own: it stays.
    assert.equal(read(copyOf(old), "scripts", "install.ps1"), "old\n");
    assert.equal(read(old, ".work", "northstar-backup", "3.0.0", "SKILL.md"), "---\nname: x\n---\n");
    assert.match(read(old, ".git", "info", "commit-banned"), /private-term/);
  });

  test("a 5.x copy moves over cleanly and keeps what the project added", () => {
    const five = project("fiveapp");
    const copy = copyOf(five);
    const published = (f) => execFileSync("git", ["-C", ROOT, "show", `v5.1.0:${f}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
    let voice;
    try {
      voice = published("references/05-writing-voice.md");
    } catch {
      return; // a shallow clone has no older releases
    }
    write(voice, copy, "references", "05-writing-voice.md");
    write(published("references/03-security.md") + "our line\n", copy, "references", "03-security.md");
    write("ours\n", copy, "references", "our-page.md");
    write(JSON.stringify({ skill: "northstar", version: "5.1.0", project: {}, policies: { updates: "auto" } }), copy, "state.json");
    // 5.x manifests listed the project's own files too.
    write(JSON.stringify({ "references/05-writing-voice.md": "x", "references/our-page.md": "x" }), copy, ".manifest.json");
    const r = cli(upstream, ["init", five]);
    assert.equal(r.status, 0, r.stderr);
    assert.ok(!fs.existsSync(path.join(copy, "references", "05-writing-voice.md")));
    assert.equal(read(copy, "references", "our-page.md"), "ours\n");
    const kept = fs.readdirSync(path.join(five, ".work", "northstar-backup", "5.1.0"), { recursive: true }).filter((f) => String(f).endsWith(".md"));
    assert.deepEqual(kept.map((f) => path.basename(f)), ["03-security.md"]);
    assert.equal(stateOf(five).policies.updates, "ask");
  });

}

function lessons() {
  const app = project("sampleapp");
  cli(upstream, ["init", app]);
  test("propose sends a clean lesson and stops a leaking or unapproved one", () => {
    const lesson = (extra, kind = "lesson") => `# Check the empty page\nKind: ${kind}\nWhy: ${extra}\nChange: add a line to references/07\nEvidence: seen on 2026-01-01\n`;
    const file = path.join(tmp, "lesson.md");
    const send = (text) => {
      fs.writeFileSync(file, text);
      return cli(copyOf(app), ["propose", file, app]);
    };
    assert.match(send(lesson("SampleApp broke")).stderr, /names the project/);
    assert.match(send(lesson("see C:\\Users\\someone\\x")).stderr, /personal path/);
    assert.match(send(lesson("mail a.b@example.com")).stderr, /e-mail/);
    assert.match(send(lesson("lists break", "rule")).stderr, /owner's yes/);
    assert.equal(send(lesson("lists break")).status, 0);
    assert.equal(send(lesson("lists break", "rule").replace("Check the", "Approved") + "Owner approved: 2026-01-01\n").status, 0);
    assert.equal(fs.readdirSync(path.join(home, "inbox")).length, 2);
  });

}
