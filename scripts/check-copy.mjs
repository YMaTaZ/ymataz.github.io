import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const TARGET_DIRS = [path.join(ROOT, "src"), path.join(ROOT, "index.html")];

const FORBIDDEN_PATTERNS = [
  { label: "手机号码明文泄露", regex: /178[-\s]?5739[-\s]?9362/g },
  { label: "禁用词：正式采纳", regex: /正式采纳/g },
  { label: "禁用词：临床部署（非否定语境）", regex: /(?<!非)临床部署/g },
  { label: "禁用词：临床实践", regex: /临床实践/g },
  { label: "禁用词：上线使用", regex: /上线使用/g },
  { label: "禁用词：第一作者", regex: /第一作者/g },
  { label: "禁用词：已发表", regex: /已发表/g },
  { label: "禁用词：我设计了这个系统", regex: /我设计了这个系统/g },
  { label: "禁用词：5 版原型 / 五版原型", regex: /(5\s*版原型|五版原型)/g },
  { label: "禁用词：三类角色", regex: /三类角色/g },
  { label: "禁用词：48 天", regex: /48\s*天/g },
  { label: "禁用词：医生", regex: /医生/g },
  { label: "禁用词：本科", regex: /本科/g },
  { label: "禁用词：应用化学", regex: /应用化学/g },
  { label: "禁用词：vibecoding", regex: /vibecoding/gi },
  { label: "禁用词：获奖", regex: /获奖/g },
  { label: "禁用词：star 数", regex: /star\s*数/gi },
  { label: "禁用引语：护士只关心今天先做什么", regex: /护士只关心今天先做什么/g },
  { label: "禁用示例真实口径混淆（148 份 / 58%）", regex: /(148\s*份|58%)/g },
];

function collectFiles(target) {
  const stat = fs.statSync(target);
  if (stat.isFile()) return [target];
  const entries = fs.readdirSync(target, { withFileTypes: true });
  const out = [];
  for (const e of entries) {
    const full = path.join(target, e.name);
    if (e.isDirectory()) out.push(...collectFiles(full));
    else if (/\.(ts|tsx|html)$/.test(e.name)) out.push(full);
  }
  return out;
}

const files = TARGET_DIRS.flatMap(collectFiles);
const violations = [];

for (const file of files) {
  const rel = path.relative(ROOT, file);
  const content = fs.readFileSync(file, "utf8");
  const lines = content.split(/\r?\n/);

  for (const { label, regex } of FORBIDDEN_PATTERNS) {
    lines.forEach((line, idx) => {
      regex.lastIndex = 0;
      if (regex.test(line)) {
        violations.push({ file: rel, line: idx + 1, label, text: line.trim() });
      }
    });
  }
}

if (violations.length > 0) {
  console.error(`FAIL: Found ${violations.length} red-line violation(s):`);
  for (const v of violations) {
    console.error(`  - ${v.file}:${v.line} [${v.label}] => ${v.text}`);
  }
  process.exit(1);
} else {
  console.log(`PASS: 0 red-line violations, 0 phone leaks across ${files.length} files.`);
}
