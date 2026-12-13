// Core contract: data stays data, commands stay commands.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { maskData, findCommands, hasCommandAtPosition } from "../index.ts";

function names(cmd: string, needle: string): string[] {
  return findCommands(maskData(cmd), needle).map((o) => o.name);
}

describe("maskData", () => {
  it("blanks single-quoted data", () => {
    assert.equal(maskData("echo 'git commit'"), "echo             ");
  });
  it("keeps command substitution inside double quotes active", () => {
    const m = maskData('echo "x $(git commit)"');
    assert.ok(m.includes("git commit"), "substitution must survive masking");
  });
  it("blanks heredoc bodies but keeps line structure", () => {
    const m = maskData("cat <<EOF\ngit commit stuff\nEOF\ngit status");
    assert.ok(!m.includes("commit stuff"));
    assert.equal(m.split("\n").length, 4);
  });
});

describe("findCommands", () => {
  it("finds nothing for quoted data", () => {
    assert.deepEqual(names("grep -rn 'git commit' scripts/", "git"), []);
    assert.deepEqual(names('rg "git commit --no-verify" docs/', "git"), []);
    assert.deepEqual(names("cat <<EOF\ngit commit -m x\nEOF", "git"), []);
  });
  it("finds real commands after separators and keywords", () => {
    assert.deepEqual(names("cd a && git commit -m x", "git"), ["git"]);
    assert.deepEqual(names("git push -u origin HEAD\ngh pr create --base main", "gh"), ["gh"]);
    assert.deepEqual(names("if true; then gh pr review --approve 7; fi", "gh"), ["gh"]);
  });
  it("skips wrappers and env assignments", () => {
    assert.deepEqual(names("sudo git commit -m x", "git"), ["git"]);
    assert.deepEqual(names("FOO=1 GIT_PAGER=cat git commit", "git"), ["git"]);
  });
  it("finds the real command next to lookalike data", () => {
    const occ = findCommands(maskData("git log --grep 'git commit'"), "git");
    assert.equal(occ.length, 1);
    assert.ok(occ[0].rest.includes("log"), "one hit, the real log invocation");
  });
  it("hasCommandAtPosition agrees", () => {
    assert.ok(hasCommandAtPosition("env timeout 5 git commit -m x", "git"));
    assert.ok(!hasCommandAtPosition("echo 'git commit'", "git"));
  });
});
