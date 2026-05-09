export function countChineseWords(text: string): number {
  const cleaned = text
    .replace(/#{1,6}\s+[^\n]*/g, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/\*(.*?)\*/g, "$1")
    .replace(/~~(.*?)~~/g, "$1")
    .replace(/`(.*?)`/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/---+/g, "")
    .replace(/>\s+[^\n]*/g, "");

  const chineseChars = cleaned.match(/[一-鿿]/g);
  return chineseChars ? chineseChars.length : 0;
}

export function checkChapterWordCount(
  content: string,
  minWords: number = 3000
): { wordCount: number; passed: boolean } {
  const wordCount = countChineseWords(content);
  return { wordCount, passed: wordCount >= minWords };
}
