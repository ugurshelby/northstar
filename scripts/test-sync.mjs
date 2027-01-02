#!/usr/bin/env node
// End-to-end test of install, sync, upgrade and propose against throwaway releases.
// Uses temporary folders only; never touches ~/.northstar or the network.
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

// Without an argument, runs its independent parts side by side.
const PARTS = ["global", "releases", "upgrade", "propose", "ignore", "install", "links", "team"];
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
const env = { ...process.env, HOME: tmp, USERPROFILE: tmp, NORTHSTAR_HOME: home, NORTHSTAR_REPO: upstream };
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
    if (entry.startsWith(".env")) continue;
    if ([".git", ".work", "model-test", "node_modules", "owner.local.json", "showcase", "docs", "skills", ".gitignore", "AGENTS.md", "CLAUDE.md", "GEMINI.md"].includes(entry)) continue;
    fs.cpSync(path.join(ROOT, entry), path.join(upstream, entry), { recursive: true });
  }
  if (part === "global") globalTests();
  else seed();
  console.log(`sync test, ${part}: all ${count} passed`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5 });
}

function seed() {
  git(upstream, "init", "-q");
  write("# Changelog\n", upstream, "CHANGELOG.md");
  release("90.0.0", "- First.");

  if (part === "releases") releases();
  if (part === "upgrade") upgrade();
  if (part === "propose") lessons();
  if (part === "ignore") ignoreRules();
  if (part === "install") installTests();
  if (part === "links") linkTests();
  if (part === "team") teamRules();
}

function globalTests() {
  const run = (...flags) => {
    const result = cli(upstream, ["global", ...flags]);
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  };
  const claude = path.join(tmp, ".claude", "CLAUDE.md");
  const codex = path.join(tmp, ".codex", "AGENTS.md");
  const gemini = path.join(tmp, ".gemini", "GEMINI.md");
  const old = "<!-- >>> northstar -->\nold\n<!-- <<< northstar -->";
  write("Shared instructions", upstream, "templates", "global.md");
  write("personal", claude);
  write(`before\n${old}\nafter`, codex);
  write("private setting", tmp, ".claude", "settings.json");
  write("private setting", tmp, ".codex", "config.toml");
  for (const dir of [".claude/skills/demo", ".agents/skills/demo", ".gemini", ".cursor"]) {
    fs.mkdirSync(path.join(tmp, dir), { recursive: true });
  }
  test("global surveys without writing or printing settings", () => {
    const out = run();
    for (const term of ["claude", "codex", "gemini", "Cursor", "duplicate", "demo", "outdated", "bytes", "--yes"]) assert.ok(out.includes(term), out);
    assert.doesNotMatch(out, /private setting/);
    assert.equal(read(claude), "personal");
    assert.ok(!fs.existsSync(home) && !fs.existsSync(gemini));
    assert.notEqual(cli(upstream, ["global", "--tools=claude,other", "--yes"]).status, 0);
    assert.equal(read(claude), "personal");
  });
  test("global filters tools, backs up, refreshes once and undoes only its section", () => {
    run("--tools=claude,codex", "--yes");
    assert.ok(!fs.existsSync(gemini));
    const backup = path.join(home, "backup");
    assert.equal(read(backup, fs.readdirSync(backup)[0], "CLAUDE.md"), "personal");
    assert.match(read(codex), /^before\n<!-- >>> northstar -->\nShared instructions\n<!-- <<< northstar -->\nafter$/);
    assert.match(run("--yes"), /current/);
    assert.equal(read(claude).split("Shared instructions").length, 2);
    assert.ok(fs.existsSync(gemini));
    fs.appendFileSync(claude, "later\n");
    const before = read(claude);
    run("--undo");
    assert.equal(read(claude), before);
    run("--undo", "--yes");
    assert.equal(read(claude), "personal\nlater\n");
    assert.equal(read(codex), `before\n${old}\nafter`);
    assert.ok(!fs.existsSync(gemini));
  });
  test("global undo consumes one backup at a time and refuses missing history", () => {
    const original = read(claude);
    run("--tools=claude", "--yes");
    const first = read(claude);
    write("Updated instructions", upstream, "templates", "global.md");
    run("--tools=claude", "--yes");
    assert.match(read(claude), /Updated instructions/);
    run("--tools=claude", "--undo", "--yes");
    assert.equal(read(claude), first);
    run("--tools=claude", "--undo", "--yes");
    assert.equal(read(claude), original);
    const result = cli(upstream, ["global", "--undo", "--yes"]);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /no backup/);
    assert.equal(read(codex), `before\n${old}\nafter`);
  });
  test("global reports a broken tool and continues with the others", () => {
    write("<!-- >>> northstar -->", codex);
    assert.match(run(), /codex .*ambiguous[\s\S]*gemini/);
    assert.match(run("--tools=claude", "--yes"), /codex .*ambiguous/);
    assert.match(read(claude), /Updated instructions/);
    const result = cli(upstream, ["global", "--yes"]);
    assert.equal(result.status, 1);
    assert.match(result.stdout, /codex .*ambiguous/);
    assert.match(read(gemini), /Updated instructions/);
    assert.equal(read(codex), "<!-- >>> northstar -->");
    run("--tools=gemini", "--undo", "--yes");
  });
  test("a linked rules file is reported and a malformed section refuses before writing", () => {
    fs.mkdirSync(path.join(tmp, "linked"));
    if (process.platform === "win32") {
      fs.rmdirSync(path.dirname(gemini));
      fs.symlinkSync(path.join(tmp, "linked"), path.dirname(gemini), "junction");
    } else fs.symlinkSync(path.join(tmp, "linked"), gemini);
    assert.match(run("--tools=gemini", "--yes"), /link/);
    assert.deepEqual(fs.readdirSync(path.join(tmp, "linked")), []);
    write("<!-- >>> northstar -->", codex);
    const before = read(claude);
    assert.notEqual(cli(upstream, ["global", "--yes"]).status, 0);
    assert.equal(read(claude), before);
  });
}

function releases() {
  const app = project("sampleapp");
  test("init installs, with a session hook and a manifest", () => {
    write('{"permissions":{"allow":["Bash(ls:*)"]}}', app, ".claude", "settings.json");
    const r = cli(upstream, ["init", app, "--yes"]);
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

function installTests() {
  const run = (...args) => {
    const result = cli(upstream, args);
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  };
  test("skill verification accepts 220 words without skills and rejects 221", () => {
    const template = path.join(upstream, "templates", "global.md");
    write("word ".repeat(220), template);
    const checks = cli(upstream, ["verify", "--skill"]);
    assert.match(checks.stdout, /verify:/);
    assert.doesNotMatch(checks.stdout, /FAIL templates\/global.md/);
    fs.appendFileSync(template, "extra");
    assert.match(cli(upstream, ["verify", "--skill"]).stdout, /FAIL templates\/global.md/);
  });
  const app = project("planning");
  const exclude = path.join(app, ".git", "info", "exclude");
  const config = path.join(app, ".claude", "settings.json");
  test("first init and explicit plans write nothing, undo keeps edited files", () => {
    write("{}\n", config);
    const before = read(exclude);
    const plan = run("init", app);
    for (const name of ["AGENTS.md", "settings.json", "commit-msg", "exclude", ".gitignore"]) assert.ok(plan.includes(name));
    assert.match(plan, /\.agents\/skills\/northstar\/ \(\d+ files\)/);
    assert.equal(plan.split("\n").filter((line) => line.replaceAll("\\", "/").includes(".agents/skills/northstar/")).length, 1);
    assert.match(plan.trim(), /--yes$/);
    run("init", app, "--yes", "--plan");
    assert.equal(read(config), "{}\n");
    assert.equal(read(exclude), before);
    assert.deepEqual(fs.readdirSync(app).sort(), [".claude", ".git"]);
    run("init", app, "--yes");
    assert.equal(stateOf(app).policies.work, "local");
    assert.equal(stateOf(app).policies.docs, "");
    const original = read(app, "CLAUDE.md");
    assert.notEqual(cli(upstream, ["init", app, "--docs=bad", "--yes"]).status, 0);
    assert.equal(read(app, "CLAUDE.md"), original);
    write("owner edit\n", app, "AGENTS.md");
    assert.match(run("undo", app), /keep edited AGENTS.md/);
    assert.ok(fs.existsSync(path.join(app, "CLAUDE.md")));
    run("undo", app, "--yes");
    assert.equal(read(config), "{}\n");
    assert.equal(read(exclude), before);
    assert.equal(read(app, "AGENTS.md"), "owner edit\n");
    assert.ok(!fs.existsSync(path.join(app, "CLAUDE.md")));
  });
  test("no-work survives repair, verification and an accepted init update", () => {
    const dir = project("minimal");
    run("init", dir, "--yes", "--no-work", "--docs=git");
    assert.equal(stateOf(dir).policies.work, "none");
    assert.equal(stateOf(dir).policies.docs, "git");
    const copy = copyOf(dir);
    write("local\n", copy, "SKILL.md");
    write(JSON.stringify({ ...stateOf(dir), version: "89.0.0" }), copy, "state.json");
    run("init", dir, "--plan", "--yes");
    assert.equal(stateOf(dir).version, "89.0.0");
    run("init", dir);
    assert.equal(stateOf(dir).version, "90.0.0");
    assert.equal(read(dir, ".git", "northstar-backup", "89.0.0", "SKILL.md"), "local\n");
    run("repair", dir);
    const verify = cli(upstream, ["verify", dir]);
    assert.doesNotMatch(verify.stdout, /FAIL \.work/);
    assert.match(verify.stdout, /verify:/);
    assert.ok(!fs.existsSync(path.join(dir, ".work")));
    const plain = path.join(tmp, "plain");
    write("mine\n", copyOf(plain), "SKILL.md");
    run("init", plain, "--no-work", "--yes");
    assert.equal(read(home, "backup", "plain", "unknown", "SKILL.md"), "mine\n");
    assert.ok(!fs.existsSync(path.join(plain, ".work")));
  });
  test("local docs can return to git, tracked docs stay visible", () => {
    const dir = project("documents");
    const block = () => read(dir, ".git", "info", "exclude");
    run("init", dir, "--yes", "--docs=local");
    assert.equal(stateOf(dir).policies.docs, "local");
    assert.match(block(), /^\/docs\/$/m);
    const initial = read(dir, ".gitignore");
    assert.equal(initial.split("\n").filter((l) => l === ".gitignore").length, 1);
    run("repair", dir);
    assert.equal(read(dir, ".gitignore"), initial);
    const state = stateOf(dir);
    for (const docs of ["git", "local"]) {
      state.policies.docs = docs;
      write(JSON.stringify(state), copyOf(dir), "state.json");
      run("repair", dir);
      assert.equal(block().includes("/docs/"), docs === "local");
    }
    write("guide", dir, "docs", "guide.md");
    git(dir, "add", "-f", "docs/guide.md");
    assert.match(run("repair", dir), /docs\/ has tracked/);
    assert.doesNotMatch(block(), /^\/docs\/$/m);
  });
  test("local docs respect the existing example and kitchen rules", () => {
    const dir = project("local-docs-ignore");
    const exclude = path.join(dir, ".git", "info", "exclude");
    write(".env.example\nAGENTS.md\n", exclude);
    run("init", dir, "--docs=local", "--yes");
    run("repair", dir);
    assert.equal(read(exclude).split("\n").filter((l) => l === "AGENTS.md").length, 1);
    assert.doesNotMatch(read(dir, ".gitignore"), /^!\.env\.example$/m);
  });
  test("a failed check-ignore leaves the ignore files alone", () => {
    const dir = project("bad-probe");
    run("init", dir, "--yes");
    const template = path.join(upstream, "templates", "git", "gitignore");
    const original = read(template);
    const before = read(dir, ".gitignore");
    try {
      fs.appendFileSync(template, "\n../outside\n");
      const result = cli(upstream, ["repair", dir]);
      assert.equal(result.status, 1);
      assert.match(result.stderr, /check-ignore failed/);
      assert.equal(read(dir, ".gitignore"), before);
    } finally {
      write(original, template);
    }
  });
  test("moving tracked ignore rules to local keeps secrets ignored", () => {
    const dir = project("moving-ignore");
    write("node_modules\n", dir, ".gitignore");
    git(dir, "add", ".gitignore");
    run("init", dir, "--yes");
    const state = stateOf(dir);
    state.policies.gitignore = "local";
    write(JSON.stringify(state), copyOf(dir), "state.json");
    run("untrack", dir);
    run("repair", dir);
    assert.match(read(dir, ".gitignore"), /^\.env\n\.env\.\*$/m);
    git(dir, "check-ignore", "--no-index", ".env");
    git(dir, "check-ignore", "--no-index", ".env.local");
  });
  test("older project-os rules survive migration", () => {
    const dir = project("old-ignore");
    const exclude = path.join(dir, ".git", "info", "exclude");
    write("# >>> project-os\nAGENTS.md\n.work/\n# <<< project-os\n", exclude);
    run("init", dir, "--yes");
    assert.doesNotMatch(read(exclude), />>> project-os/);
    assert.match(read(exclude), /^AGENTS\.md$/m);
    assert.match(read(exclude), /^\.work\/$/m);
  });
}

function linkTest(name, fn) {
  test(name, () => {
    try {
      fn();
    } catch (error) {
      if (!["link", "symlink"].includes(error.syscall) || !["EPERM", "ENOSYS", "ENOTSUP", "EACCES"].includes(error.code)) throw error;
      console.log("  skip: links unavailable");
    }
  });
}

function linkTests() {
  const run = (...args) => {
    const result = cli(upstream, args);
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  };
  linkTest("a link above the backup home is allowed", () => {
    fs.mkdirSync(home, { recursive: true });
    const alias = path.join(tmp, "alias");
    fs.symlinkSync(home, alias, "junction");
    const dir = path.join(tmp, "plain-alias");
    fs.mkdirSync(dir);
    const result = cli(upstream, ["init", dir, "--no-work", "--yes"], { NORTHSTAR_HOME: path.join(alias, "shared") });
    assert.equal(result.status, 0, result.stderr);
    assert.ok(fs.existsSync(copyOf(dir)));
  });
  test("install and undo with a separate repository folder", () => {
    const dir = path.join(tmp, "separate");
    const metadata = path.join(tmp, "metadata");
    fs.mkdirSync(dir);
    git(dir, "init", "-q", "--separate-git-dir", metadata);
    write("original\n", metadata, "info", "exclude");
    const pointer = read(dir, ".git");
    run("init", dir, "--plan");
    run("init", dir, "--yes");
    assert.match(read(metadata, "info", "exclude"), />>> northstar/);
    run("undo", dir, "--yes");
    assert.equal(read(metadata, "info", "exclude"), "original\n");
    assert.equal(read(dir, ".git"), pointer);
  });
  test("a worktree is protected through the shared git folder, and undo restores it", () => {
    const main = path.join(tmp, "wt-main");
    const dir = path.join(tmp, "wt-branch");
    fs.mkdirSync(main);
    git(main, "init", "-q");
    write("node_modules\n", main, ".gitignore");
    git(main, "add", ".gitignore");
    git(main, "-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-qm", "start");
    git(main, "worktree", "add", "-q", dir, "-b", "side");
    const before = read(main, ".git", "info", "exclude");
    run("init", dir, "--yes");
    for (const name of [".env", ".env.local", "AGENTS.md"]) git(dir, "check-ignore", "-q", "--no-index", name);
    assert.ok(fs.existsSync(path.join(main, ".git", "hooks", "pre-commit")));
    assert.ok(fs.existsSync(path.join(main, ".git", "info", "commit-banned")));
    run("undo", dir, "--yes");
    assert.equal(read(main, ".git", "info", "exclude"), before);
    assert.ok(!fs.existsSync(path.join(main, ".git", "hooks", "pre-commit")));
  });
  for (const rule of [".env.example", ".env*"]) test(`an example file hidden by ${rule} in the local exclude stays hidden after repair`, () => {
    const dir = path.join(tmp, rule === ".env*" ? "hidden-all" : "hidden-example");
    fs.mkdirSync(dir);
    git(dir, "init", "-q");
    write("node_modules\n", dir, ".gitignore");
    git(dir, "add", ".gitignore");
    write(`${rule}\n`, dir, ".git", "info", "exclude");
    run("init", dir, "--yes");
    run("repair", dir);
    for (const name of [".env", ".env.example"]) git(dir, "check-ignore", "-q", "--no-index", name);
  });
  linkTest("linked custom hooks and tracked ignore files stay in place", () => {
    const dir = project("linked-hooks");
    const hook = path.join(dir, ".git", "hooks", "pre-commit");
    const ignore = path.join(dir, ".gitignore");
    const source = path.join(tmp, "custom");
    write("custom\n", source);
    fs.symlinkSync(source, hook, "file");
    fs.symlinkSync(source, ignore, "file");
    git(dir, "add", "-f", ".gitignore");
    run("init", dir, "--yes");
    run("repair", dir);
    for (const file of [hook, ignore]) assert.ok(fs.lstatSync(file).isSymbolicLink());
    assert.equal(read(source), "custom\n");
  });
  linkTest("linked project files survive install and update, the release copy refuses them", () => {
    const dir = project("linked-layout");
    const source = path.join(tmp, "shared-settings");
    write("{}\n", source);
    const files = ["AGENTS.md", "CLAUDE.md", "GEMINI.md", ".claude/settings.json", ".claude/agents/critic.md"];
    fs.mkdirSync(path.join(dir, ".claude", "agents"), { recursive: true });
    for (const file of files) fs.linkSync(source, path.join(dir, file));
    const out = run("init", dir, "--yes");
    for (const file of files) assert.ok(out.includes("keep linked " + file));
    write(JSON.stringify({ ...stateOf(dir), version: "89.0.0" }), copyOf(dir), "state.json");
    run("init", dir);
    assert.equal(stateOf(dir).version, "90.0.0");
    assert.equal(read(source), "{}\n");
    for (const file of files) assert.equal(fs.statSync(path.join(dir, file)).nlink, 6);
    fs.linkSync(path.join(copyOf(dir), "SKILL.md"), path.join(tmp, "linked-skill"));
    assert.equal(cli(upstream, ["init", dir]).status, 1);
  });
  test("tracked ignore files stay byte-identical and existing ignore patterns are respected", () => {
    const dir = project("tracked-ignore");
    write("*.tmp\r\n", dir, ".gitignore");
    git(dir, "add", "-f", ".gitignore");
    write(".env*\n", dir, ".git", "info", "exclude");
    run("init", dir, "--yes");
    assert.equal(read(dir, ".gitignore"), "*.tmp\r\n");
    assert.doesNotMatch(read(dir, ".git", "info", "exclude"), /^\.env(\.\*)?$/m);
    write("", dir, ".git", "info", "exclude");
    run("repair", dir);
    run("repair", dir);
    assert.equal(read(dir, ".gitignore"), "*.tmp\r\n");
    assert.match(read(dir, ".git", "info", "exclude"), /^\.env\n\.env\.\*$/m);
  });
  test("a late link stops the entire install", () => {
    const dir = project("late-link");
    const outside = path.join(tmp, "other");
    fs.mkdirSync(outside);
    fs.symlinkSync(outside, path.join(dir, ".claude"), "junction");
    const before = read(dir, ".git", "info", "exclude");
    assert.notEqual(cli(upstream, ["init", dir, "--yes"]).status, 0);
    assert.deepEqual(fs.readdirSync(dir).sort(), [".claude", ".git"]);
    assert.equal(read(dir, ".git", "info", "exclude"), before);
    assert.deepEqual(fs.readdirSync(outside), []);
  });
  test("a clean message checks the full list before any per-hit diagnostics", () => {
    const hook = read(upstream, "templates", "git", "hooks", "commit-msg");
    const fast = hook.slice(0, hook.indexOf("while IFS="));
    assert.match(fast, /grep -iE -- "\$patterns"/);
    assert.match(fast, /1\) exit 0/);
    const ci = read(ROOT, ".github", "workflows", "verify.yml");
    assert.doesNotMatch(ci, /appshot/i);
    assert.match(ci, /cli\.mjs init "\$demo" --yes/);
  });
  test("ordinary handoff passes and one invalid expression cannot hide a match", () => {
    const dir = project("terms");
    run("init", dir, "--yes");
    const list = path.join(dir, ".git", "info", "commit-banned");
    fs.appendFileSync(list, Array.from({ length: 150 }, (_, i) => `owner-term-${i}\n`).join(""));
    git(dir, "commit", "--allow-empty", "-qm", "fix: handoff");
    assert.throws(() => git(dir, "commit", "--allow-empty", "-qm", "fix: owner-term-149"), /owner-term-149/);
    assert.throws(() => git(dir, "commit", "--allow-empty", "-qm", "fix: handoff note"), /handoff note/);
    fs.appendFileSync(list, "[\nowner[0-9]+\n");
    assert.throws(() => git(dir, "commit", "--allow-empty", "-qm", "fix: OWNER42"), /owner\[0-9\]\+/);
    assert.throws(() => git(dir, "commit", "--allow-empty", "-qm", "fix: handoff note"), /handoff note/);
  });
}

function ignoreRules() {
  test("a project can keep .gitignore in git", () => {
    const pub = project("publicapp");
    write("node_modules\n.env\n.env.*\n!.env.example\ndist\n", pub, ".gitignore");
    cli(upstream, ["init", pub, "--yes"]);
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
    cli(upstream, ["init", app, "--yes"]);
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
    cli(upstream, ["init", hidden, "--yes"]);
    cli(copyOf(hidden), ["repair", hidden]);
    assert.ok(ignored(hidden, ".env.example"));
    assert.ok(ignored(hidden, ".env") && ignored(hidden, ".env.local"));
    const elsewhere = project("hiddenelsewhere");
    write(".env.example\n", elsewhere, ".git", "info", "exclude");
    cli(upstream, ["init", elsewhere, "--yes"]);
    assert.ok(ignored(elsewhere, ".env.example"));
    const nested = project("nestedexample");
    write("services/api/.env.example\n", nested, ".gitignore");
    cli(upstream, ["init", nested, "--yes"]);
    assert.ok(ignored(nested, "services/api/.env.example"));
    const open = project("openexample");
    write("node_modules\n", open, ".gitignore");
    cli(upstream, ["init", open, "--yes"]);
    assert.ok(!ignored(open, ".env.example"));
    assert.ok(ignored(open, ".env") && ignored(open, ".env.local"));
  });

  test("a human co-author stays, an AI one goes", () => {
    const app = project("pairapp");
    cli(upstream, ["init", app, "--yes"]);
    const people = ["Ayşe Demir <ayse@example.com>", "Claude Dupont <claude@example.org>", "Devin Carter <devin@example.org>", "Claude Ainsworth <claude@example.org>", "Gemini Clifford <g@example.org>", "Jane Doe <jane@openai.com>"];
    const tools = ["Claude <noreply@anthropic.com>", "Claude Opus 5.6 (1M context) <noreply@anthropic.com>", "Cursor <cursoragent@cursor.com>", "Copilot <175728472+Copilot@users.noreply.github.com>", "gemini-cli <x@example.com>", "Codex <codex@openai.com>", "OpenAI ChatGPT <bot@example.org>", "Claude Sonnet 5.6 <bot@example.org>", "GitHub Copilot <bot@example.org>", "google-labs-jules[bot] <1+google-labs-jules[bot]@users.noreply.github.com>", "Devin AI <158243242+devin-ai-integration[bot]@users.noreply.github.com>", "aider (gpt-6) <aider@aider.chat>"];
    write("x\n", app, "README.md");
    git(app, "add", "README.md");
    git(app, "commit", "-qm", "docs: add readme", "-m", [...people, ...tools].map((p, i) => `${i % 2 ? "Co-authored-by" : "Co-Authored-By"}: ${p}`).join("\n"));
    const left = git(app, "log", "-1", "--format=%B").split("\n").filter((l) => /^co-authored-by:/i.test(l)).map((l) => l.replace(/^[^:]*: /, ""));
    assert.deepEqual(left, people);
    write("y\n", app, "README.md");
    assert.throws(() => git(app, "commit", "-qam", "Co-authored-by: handoff note"), "only a line with an address is a person");
  });

  test("secrets in folders with special letters are stopped", () => {
    const app = project("accentapp");
    cli(upstream, ["init", app, "--yes"]);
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
    const r = cli(upstream, ["init", large, "--yes"]);
    assert.equal(r.status, 0, r.stderr);
    assert.equal(stateOf(large).policies.agents_md, "local");
  });

  test("rule files a team already keeps in git stay there", () => {
    const team = project("teamapp");
    write("node_modules\n.env\n.env.*\n!.env.example\n", team, ".gitignore");
    write("team rules\n", team, "AGENTS.md");
    git(team, "add", ".gitignore", "AGENTS.md");
    git(team, "commit", "-qm", "chore: start");
    assert.equal(cli(upstream, ["init", team, "--yes"]).status, 0);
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
    assert.equal(cli(upstream, ["init", app, "--yes"]).status, 0);
    const outside = path.join(tmp, "outside");
    write("not northstar's\n", outside, "quality.md");
    fs.rmSync(path.join(copyOf(app), "rules"), { recursive: true });
    fs.symlinkSync(outside, path.join(copyOf(app), "rules"), "junction");
    write(JSON.stringify({ ...stateOf(app), version: "89.0.0" }), copyOf(app), "state.json");
    const before = read(copyOf(app), "SKILL.md");
    write(before + "edited\n", copyOf(app), "SKILL.md");
    const r = cli(upstream, ["init", app, "--yes"]);
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /is a link/);
    assert.equal(read(outside, "quality.md"), "not northstar's\n");
    assert.equal(read(copyOf(app), "SKILL.md"), before + "edited\n");
    assert.equal(stateOf(app).version, "89.0.0");
  });

  test("a folder without state.json keeps its files", () => {
    const app = project("nostate");
    write("somebody's text\n", copyOf(app), "rules", "quality.md");
    assert.equal(cli(upstream, ["init", app, "--yes"]).status, 0);
    assert.equal(read(app, ".work", "northstar-backup", "unknown", "rules", "quality.md"), "somebody's text\n");
  });

  test("existing hooks, a shared hook folder and the git identity stay", () => {
    const app = project("hookapp");
    write("#!/bin/sh\n# checks for northstar app\nexit 0\n", app, ".git", "hooks", "pre-commit");
    git(app, "config", "user.email", "team@example.com");
    cli(upstream, ["init", app, "--yes"]);
    write(JSON.stringify({ ...stateOf(app), owner: { git_email: "owner@example.com", git_name: "Owner" } }), copyOf(app), "state.json");
    cli(copyOf(app), ["repair", app]);
    assert.match(read(app, ".git", "hooks", "pre-commit"), /checks for northstar app/);
    assert.match(read(app, ".git", "hooks", "commit-msg"), /^# northstar commit-msg:/m);
    assert.equal(git(app, "config", "--local", "user.email").trim(), "team@example.com");
    const shared = project("sharedhooks");
    git(shared, "config", "core.hooksPath", path.join(tmp, "hooks"));
    cli(upstream, ["init", shared, "--yes"]);
    assert.ok(!fs.existsSync(path.join(tmp, "hooks")));
    assert.doesNotMatch(cli(copyOf(shared), ["sync", shared, "--quiet"]).stdout, /hooks/);
  });

  test("a damaged version cannot move the backup, a missing manifest is rebuilt", () => {
    const app = project("damaged");
    cli(upstream, ["init", app, "--yes"]);
    write("ours\n", copyOf(app), "rules", "quality.md");
    write(JSON.stringify({ ...stateOf(app), version: "../../../out" }), copyOf(app), "state.json");
    assert.equal(cli(upstream, ["init", app, "--yes"]).status, 0);
    assert.equal(read(app, ".work", "northstar-backup", "0.0.0", "rules", "quality.md"), "ours\n");
    fs.rmSync(path.join(copyOf(app), ".manifest.json"));
    assert.equal(cli(upstream, ["init", app, "--yes"]).status, 0);
    assert.ok(fs.existsSync(path.join(copyOf(app), ".manifest.json")));
  });

  test("init upgrades a copy from before manifests, old name included", () => {
    const old = project("oldapp");
    const legacy = path.join(old, ".agents", "skills", "project-os");
    write(JSON.stringify({ skill: "project-os", version: "3.0.0", project: { name: "oldapp" }, owner: { language: "tr" }, policies: { push: "ask" }, upstream: { write_back: "direct" } }), legacy, "state.json");
    write("---\nname: x\n---\n", legacy, "SKILL.md");
    write("old\n", legacy, "scripts", "install.ps1");
    write("term one\n# owner-specific\nprivate-term\n", old, ".git", "info", "commit-banned");
    const r = cli(upstream, ["init", old, "--yes"]);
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
    const r = cli(upstream, ["init", five, "--yes"]);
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
  cli(upstream, ["init", app, "--yes"]);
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
