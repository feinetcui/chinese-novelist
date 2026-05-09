const fs = require("fs");
const path = require("path");

const guidesDir = path.resolve(
  __dirname,
  "../.claude/skills/chinese-novelist/references/guides"
);
const outFile = path.resolve(__dirname, "../src/lib/claude/prompts/guides.ts");

const files = fs.readdirSync(guidesDir).filter((f) => f.endsWith(".md"));

let output = `// Auto-generated from skill reference guides. Do not edit manually.\n\n`;

for (const file of files) {
  const name = file.replace(".md", "").replace(/-([a-z])/g, (_, c) => c.toUpperCase());
  const content = fs.readFileSync(path.join(guidesDir, file), "utf-8");
  const escaped = content
    .replace(/\\/g, "\\\\")
    .replace(/`/g, "\\`")
    .replace(/\$/g, "\\$");
  output += `export const ${name} = \`${escaped}\`;\n\n`;
}

fs.writeFileSync(outFile, output, "utf-8");
console.log(`Generated guides.ts with ${files.length} guides.`);
