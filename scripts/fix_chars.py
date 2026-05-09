import sys

with open("src/app/create/page.tsx", "r", encoding="utf-8") as f:
    content = f.read()

start_marker = "          const outlineText = outlineMatch?.[1]?.trim();"
end_marker = "          if (charactersText) {\n            store.setCharacterProfiles(charactersText);\n          }"

start = content.find(start_marker)
end = content.find(end_marker)
if start < 0 or end < 0:
    print("ERROR: markers not found", start, end)
    sys.exit(1)

end += len(end_marker)

new_block = """          const outlineText = outlineMatch?.[1]?.trim();
          const charactersText = charactersMatch?.[1]?.trim();
          const planText = planMatch?.[1]?.trim();

          // Extract characters section by keyword if regex didn't match
          let finalCharacters = charactersText || "";
          if (!finalCharacters) {
            const charSplit = cleanResult.match(/[\\s\\S]*?((?:##\\s*)?(?:人物|角色|人物档案|人物设定|Character)[^\\n]*\\n[\\s\\S]*)/i);
            if (charSplit?.[1]) {
              const endMatch = charSplit[1].match(/^([\\s\\S]*?)(?=\\{[\\s\\S]*?"totalChapters"|```json|$)/i);
              finalCharacters = (endMatch?.[1] || charSplit[1]).trim();
            }
          }

          // Extract outline: everything before the character section
          let finalOutline = outlineText || "";
          if (!finalOutline) {
            const charStart = cleanResult.search(/(?:##\\s*)?(?:人物|角色|人物档案|人物设定|Character)/i);
            if (charStart > 50) {
              finalOutline = cleanResult.substring(0, charStart).trim();
            }
          }
          if (!finalOutline) {
            finalOutline = cleanResult.trim();
          }
          if (!finalOutline) {
            finalOutline = result.replace(/<\\/?think[^>]*>/gi, "").trim() || "(为返回有效内容，请重试)";
          }
          store.setOutline(finalOutline);

          if (finalCharacters) {
            store.setCharacterProfiles(finalCharacters);
          }"""

content = content[:start] + new_block + content[end:]

with open("src/app/create/page.tsx", "w", encoding="utf-8") as f:
    f.write(content)

print("OK")
