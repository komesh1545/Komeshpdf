export function parsePageSelection(input: string, count: number, mode: "keep" | "drop"): number[] {
  const raw = input.trim();
  if (!raw) throw new Error("Type page numbers, like 1-3, 5.");
  const parts = raw.split(/[,\s]+/).filter(Boolean);
  const chosen: number[] = [];
  for (const part of parts) {
    const match = /^(\d+)(?:-(\d+))?$/.exec(part);
    if (!match) throw new Error(`“${part}” is not a page or a range.`);
    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : start;
    if (start < 1 || end > count || start > end) {
      throw new Error(`Use pages from 1 to ${count}.`);
    }
    for (let n = start; n <= end; n += 1) chosen.push(n - 1);
  }
  const unique = [...new Set(chosen)];
  if (mode === "keep") {
    if (!unique.length) throw new Error("Choose at least one page.");
    return unique;
  }
  const drop = new Set(unique);
  const keep: number[] = [];
  for (let i = 0; i < count; i += 1) if (!drop.has(i)) keep.push(i);
  if (!keep.length) throw new Error("That would delete every page.");
  return keep;
}
