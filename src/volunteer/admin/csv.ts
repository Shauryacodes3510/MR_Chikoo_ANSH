export interface Person { name: string; email: string; phone: string }

/** Pasted rows or a CSV file: name, email, phone in any order, with or without a header. */
export function parsePeople(text: string): Person[] {
  return text.split(/\r?\n/).map((line) => {
    const cells = (line.match(/"(?:[^"]|"")*"|[^,;\t]+/g) ?? []).map((c) => c.trim().replace(/^"|"$/g, '').replace(/""/g, '"').trim()).filter(Boolean);
    const email = cells.find((c) => c.includes('@')) ?? '';
    const phone = cells.find((c) => c !== email && /^[+\d][\d\s-]{6,}$/.test(c)) ?? '';
    return { name: cells.find((c) => c !== email && c !== phone) ?? '', email, phone };
  }).filter((p) => p.email);
}

/** Text a spreadsheet would run as a formula gets a leading apostrophe. */
export function toCsv(rows: string[][]): string {
  return rows.map((r) => r.map((cell) => {
    const safe = /^[=+\-@\t\r]/.test(cell) ? `'${cell}` : cell;
    return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
  }).join(',')).join('\r\n');
}
