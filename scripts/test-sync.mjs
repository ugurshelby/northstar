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
const PARTS = ["releases", "upgrade", "propose", "ignore"];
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
    if ([".git", ".work", "model-test", "node_modules", "owner.local.json", "showcase", "catalog", "security", ".gitignore"].includes(entry)) continue;
    fs.cpSync(path.join(ROOT, entry), path.join(upstream, entry), { recursive: true, filter: (p) => !/design[\\/](vendor|library)/.test(p) });
  }
  git(upstream, "init", "-q");
  write("# Changelog\n", upstream, "CHANGELOG.md");
  release("90.0.0", "- First.");

  if (part === "releases") releases();
  if (part === "upgrade") upgrade();
  if (part === "propose") lessons();
  if (part === "ignore") ignoreRules();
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

  // Specialize the project the way an agent does.
  fs.rmSync(path.join(copyOf(app), "stacks", "electron.md"));
  write("my rules\n", app, "AGENTS.md");
  write("edited in place\n", copyOf(app), "references", "05-writing-voice.md");
  release("90.1.0", "- New rule.\n- Projects: add the new line.", () => {
    write("new\n", upstream, "references", "99-new.md");
    fs.rmSync(path.join(upstream, "references", "09-migrations.md"));
  });

  test("the daily limit holds a new release back until the next check", () => {
    cli(copyOf(app), ["sync", app, "--quiet"]);
    assert.equal(stateOf(app).version, "90.0.0");
  });

  test("a minor release installs itself and keeps project work", () => {
    fs.rmSync(path.join(home, "check.json"));
    const r = cli(copyOf(app), ["sync", app, "--quiet"]);
    assert.match(r.stdout, /90\.0\.0 -> 90\.1\.0/);
    assert.equal(stateOf(app).version, "90.1.0");
    assert.deepEqual(stateOf(app).pending, { from: "90.0.0", to: "90.1.0" });
    assert.equal(read(app, "AGENTS.md"), "my rules\n");
    assert.ok(fs.existsSync(path.join(copyOf(app), "references", "99-new.md")));
    assert.ok(!fs.existsSync(path.join(copyOf(app), "references", "09-migrations.md")), "removed upstream");
    assert.ok(!fs.existsSync(path.join(copyOf(app), "stacks", "electron.md")), "pruned material stays pruned");
    assert.equal(read(app, ".work", "northstar-backup", "90.0.0", "references", "05-writing-voice.md"), "edited in place\n");
    const kept = fs.readdirSync(path.join(app, ".work", "northstar-backup", "90.0.0"), { recursive: true }).filter((f) => String(f).endsWith(".md"));
    assert.equal(kept.length, 1, "only the edited file is kept aside");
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
    assert.equal(stateOf(app).version, "90.1.0");
    assert.equal(cli(copyOf(app), ["sync", app, "--major"]).status, 0);
    assert.equal(stateOf(app).version, "91.0.0");
  });

  test("policies: notify offers, off stays silent", () => {
    release("91.0.1", "- Fix.");
    const set = (updates) => {
      const s = stateOf(app);
      s.policies.updates = updates;
      write(JSON.stringify(s), copyOf(app), "state.json");
      fs.rmSync(path.join(home, "check.json"));
    };
    set("off");
    assert.equal(cli(copyOf(app), ["sync", app, "--quiet"]).stdout, "");
    write("{}", home, "check.json");
    set("notify");
    assert.match(cli(copyOf(app), ["sync", app, "--quiet"]).stdout, /91\.0\.1 is available/);
    assert.equal(stateOf(app).version, "91.0.0");
  });

  test("a failing network never breaks a session", () => {
    fs.rmSync(path.join(home, "check.json"));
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

function upgrade() {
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
    assert.equal(s.policies.updates, "auto");
    assert.ok(!fs.existsSync(legacy));
    assert.ok(!fs.existsSync(path.join(copyOf(old), "scripts", "install.ps1")));
    assert.ok(fs.existsSync(path.join(old, ".work", "northstar-backup", "3.0.0", "scripts", "install.ps1")));
    assert.match(read(old, ".git", "info", "commit-banned"), /private-term/);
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
